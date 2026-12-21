import { Fragment, useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { Alert } from 'gold-ui-kit'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpDownIcon, ChevronUpIcon } from '@heroicons/react/20/solid'
import { FunnelIcon, InboxIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Button } from 'gold-ui-kit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'
import type { Paginate } from '../api/types'
import { errorText } from '../api/errors'
import { translate, useT } from '../i18n'
import { formatDate } from '../lib/format'

export interface Column<T> {
  key: string
  title?: ReactNode
  dataIndex?: string
  align?: 'start' | 'center' | 'end'
  render?: (row: T) => ReactNode
  /** The API's field name to sort this column by (the list's QueryFields); unset: not sortable. */
  sort?: string
}

const ALIGN = { start: 'text-left', center: 'text-center', end: 'text-right' }

interface Props<T> {
  columns: Column<T>[]
  data?: Paginate<T> | T[]
  loading?: boolean
  error?: FetchBaseQueryError | SerializedError
  uniqueKey?: string
  page?: number
  size?: number
  onPage?: (page: number) => void
  /** Extra controls on the right of the toolbar (filters). */
  toolbar?: ReactNode
  /** API sort: "field" or "-field" (see Column.sort). */
  sort?: string
  onSort?: (sort: string) => void
  /** API search over the list's text fields; without it the search box filters the rows on screen. */
  search?: { value: string; onChange: (value: string) => void }
  /** API filter expression typed by the user (eq, contains, and/or…), applied on Enter. */
  filter?: { value: string; onApply: (value: string) => void }
}

const fold = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Page numbers around the current one, with gaps: 1 … 4 5 6 … 12. */
function pages(current: number, total: number): (number | null)[] {
  const out: (number | null)[] = []
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= 1) out.push(p)
    else if (out.at(-1) !== null) out.push(null)
  }
  return out
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/

/** A field's label: the shared `fields.*` text when there is one, else its name in words (lastLoginAt → Last login at). */
function fieldLabel(key: string): string {
  const known = translate(`fields.${key}`)
  if (known !== `fields.${key}`) return known
  const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** A field's value in the detail row: dates in the user's locale, yes/no badges, objects as JSON. */
function fieldValue(value: unknown): ReactNode {
  if (value === null || value === undefined || value === '') return <span className="text-ink-400">—</span>
  if (typeof value === 'boolean') return <span className={`chip ${value ? 'chip-up' : 'chip-flat'}`}>{translate(value ? 'common.yes' : 'common.no')}</span>
  if (typeof value === 'string' && ISO_DATE.test(value)) return formatDate(value)
  if (typeof value === 'object') return <code className="whitespace-pre-wrap break-all font-mono text-xs">{JSON.stringify(value, null, 2).slice(0, 2000)}</code>
  const text = String(value)
  return <span className="whitespace-pre-wrap break-all">{text.length > 1000 ? `${text.slice(0, 1000)}…` : text}</span>
}

/** Clicks on the row's own controls (buttons, links, inputs) do not open its details. */
const fromControl = (e: MouseEvent) => !!(e.target as HTMLElement).closest('button, a, input, select, textarea, label, [role="button"], [role="switch"]')

/**
 * A list from the API: a search box (over the whole list through the API's filter when the page gives
 * `search`, otherwise over the rows on screen), an optional filter expression, sortable headers, the rows,
 * the total and paging, and the API's error message (a bad filter answers 400 with the reason). Its own
 * table rather than the kit's: sticky header, row hover and skeleton rows that match the rest of the panel.
 * The table runs from one edge of the page to the other; a click on a row opens every field of the record under it.
 */
export function DataTable<T extends object>({ columns, data, loading, error, uniqueKey = 'id', page, size, onPage, toolbar, sort, onSort, search, filter: apiFilter }: Props<T>) {
  const t = useT()
  const [filter, setFilter] = useState('')
  const [open, setOpen] = useState<Set<string>>(() => new Set())
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const [filtering, setFiltering] = useState(!!apiFilter?.value)
  const [draft, setDraft] = useState(apiFilter?.value ?? '')
  const rows = Array.isArray(data) ? data : (data?.items ?? [])
  const paged = data && !Array.isArray(data) ? data : null
  const shown = useMemo(() => {
    const q = search ? '' : fold(filter.trim())
    if (!q) return rows
    return rows.filter((r) => fold(Object.values(r).filter((v) => typeof v === 'string' || typeof v === 'number').join(' ')).includes(q))
  }, [rows, filter, search])
  const nextSort = (field: string) => (sort === field ? `-${field}` : sort === `-${field}` ? '' : field)
  const apply = (value: string) => {
    setDraft(value)
    apiFilter?.onApply(value.trim())
  }
  const total = paged?.totalItems ?? rows.length
  const current = page ?? paged?.pageIndex ?? 1
  const perPage = size ?? paged?.pageSize ?? rows.length
  const cell = (row: T, c: Column<T>): ReactNode => (c.render ? c.render(row) : String((row as Record<string, unknown>)[c.dataIndex ?? c.key] ?? '—'))

  return (
    <div className="space-y-3">
      {error && <Alert color="danger" variant="filled" title={t('common.loadFailed')} description={errorText(error, t('common.loadFailed'))} />}
      {/* Edge to edge: the negative margins undo the page's own padding (Layout: px-3, sm:px-6). */}
      <section className="-mx-3 border-y border-ink-950/[0.08] bg-white sm:-mx-6 dark:border-white/[0.07] dark:bg-[#1c1c1c]">
        <div className="relative z-10 flex flex-col gap-3 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <label className="group flex h-8 w-full items-center gap-2 rounded-lg border border-ink-950/[0.12] bg-white px-2.5 text-[13px] transition-all focus-within:border-ink-950/40 focus-within:ring-2 focus-within:ring-ink-950/10 sm:max-w-xs dark:border-white/10 dark:bg-white/5 dark:focus-within:border-white/30">
            <MagnifyingGlassIcon className="h-4 w-4 shrink-0 text-ink-400 group-focus-within:text-ink-700 dark:group-focus-within:text-white" />
            {search ? (
              <input value={search.value} onChange={(e) => search.onChange(e.target.value)} placeholder={t('common.search')} className="w-full bg-transparent outline-none placeholder:text-slate-400" data-testid="table-search" />
            ) : (
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t('common.filterPage')} className="w-full bg-transparent outline-none placeholder:text-slate-400" data-testid="table-filter" />
            )}
          </label>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            {toolbar}
            {apiFilter && (
              <Button size="sm" variant={apiFilter.value ? 'filled' : 'text'} color={apiFilter.value ? 'primary' : 'default'} onClick={() => setFiltering((f) => !f)} aria-expanded={filtering} data-testid="table-filter-toggle">
                <FunnelIcon className="h-4 w-4" /> {t('common.filter')}
              </Button>
            )}
            <span className="chip chip-flat shrink-0">{t('common.total', { count: total })}</span>
          </div>
        </div>
        {apiFilter && filtering && (
          <div className="flex flex-col gap-2 border-t border-ink-950/[0.07] px-3 py-2.5 sm:px-6 dark:border-white/[0.06]">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && apply(draft)}
                placeholder="isActive eq true and email contains 'acme'"
                spellCheck={false}
                className="h-8 w-full rounded-lg border border-ink-950/[0.12] bg-white px-2.5 font-mono text-xs outline-none focus:border-ink-950/40 focus:ring-2 focus:ring-ink-950/10 dark:border-white/10 dark:bg-white/5 dark:focus:border-white/30"
                data-testid="table-filter-input"
              />
              <div className="flex shrink-0 gap-2">
                <Button size="sm" color="primary" onClick={() => apply(draft)} data-testid="table-filter-apply">
                  {t('common.filterApply')}
                </Button>
                <Button size="sm" variant="text" onClick={() => apply('')} disabled={!draft && !apiFilter.value}>
                  {t('common.filterClear')}
                </Button>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('common.filterHint')}</p>
          </div>
        )}
        {/* Only the table clips to the rounded corners: the toolbar's drop-downs must not be cut off. */}
        <div className="border-t border-ink-950/[0.07] dark:border-white/[0.06]">
          <div className="table-scroll thin-scroll overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th className="sticky top-0 w-8 border-b border-ink-950/[0.07] bg-[#f7f7f7] pl-3 sm:pl-6 dark:border-white/[0.06] dark:bg-white/[0.03]" aria-label={t('common.details')} />
                  {columns.map((c) => (
                    <th
                      key={c.key}
                      aria-sort={c.sort && sort === c.sort ? 'ascending' : c.sort && sort === `-${c.sort}` ? 'descending' : undefined}
                      className={`sticky top-0 whitespace-nowrap border-b border-ink-950/[0.07] bg-[#f7f7f7] px-3 py-2 last:pr-3 sm:last:pr-6 ${ALIGN[c.align ?? 'start']} text-xs font-medium text-ink-600 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-ink-400`}
                    >
                      {c.sort && onSort ? (
                        <button type="button" onClick={() => onSort(nextSort(c.sort!))} className="inline-flex items-center gap-1 hover:text-ink-950 dark:hover:text-white" data-testid={`sort-${c.sort}`}>
                          {c.title}
                          {sort === c.sort ? <ChevronUpIcon className="h-3.5 w-3.5" /> : sort === `-${c.sort}` ? <ChevronDownIcon className="h-3.5 w-3.5" /> : <ChevronUpDownIcon className="h-3.5 w-3.5 opacity-40" />}
                        </button>
                      ) : (
                        c.title
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 6 }, (_, i) => (
                      <tr key={i}>
                        <td className="border-b border-ink-950/[0.06] pl-3 sm:pl-6 dark:border-white/[0.04]" />
                        {columns.map((c) => (
                          <td key={c.key} className="border-b border-ink-950/[0.06] px-3 py-[9.5px] dark:border-white/[0.04]">
                            <span className="block h-3 animate-pulse rounded bg-ink-950/[0.06] dark:bg-white/10" style={{ width: `${45 + ((i * 7 + c.key.length * 11) % 45)}%` }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : shown.map((row, i) => {
                      const id = String((row as Record<string, unknown>)[uniqueKey] ?? i)
                      const expanded = open.has(id)
                      return (
                        <Fragment key={id}>
                          <tr
                            className={`group cursor-pointer transition-colors hover:bg-[#f7f7f7] dark:hover:bg-white/[0.03] ${expanded ? 'bg-[#f7f7f7] dark:bg-white/[0.03]' : ''}`}
                            onClick={(e) => !fromControl(e) && toggle(id)}
                            aria-expanded={expanded}
                            data-testid="table-row"
                          >
                            <td className="border-b border-ink-950/[0.06] pl-3 align-middle sm:pl-6 dark:border-white/[0.04]">
                              <ChevronRightIcon className={`h-4 w-4 text-ink-400 transition-transform ${expanded ? 'rotate-90 text-ink-700 dark:text-white' : ''}`} />
                            </td>
                            {columns.map((c, ci) => (
                              <td key={c.key} className={`border-b border-ink-950/[0.06] px-3 py-[7.5px] align-middle text-[13px] last:pr-3 sm:last:pr-6 ${ALIGN[c.align ?? 'start']} text-ink-700 dark:border-white/[0.04] dark:text-ink-300 ${ci === 0 ? 'font-semibold text-ink-950 dark:text-white' : ''}`}>
                                {cell(row, c)}
                              </td>
                            ))}
                          </tr>
                          {expanded && (
                            <tr data-testid="table-details">
                              <td colSpan={columns.length + 1} className="border-b border-ink-950/[0.06] bg-[#fafafa] px-3 py-3 sm:px-6 sm:pl-14 dark:border-white/[0.04] dark:bg-white/[0.02]">
                                <dl className="grid gap-x-6 gap-y-2.5 text-[13px] sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                                  {Object.entries(row as Record<string, unknown>).map(([k, v]) => (
                                    <div key={k} className="min-w-0">
                                      <dt className="text-xs text-ink-500 dark:text-ink-400">{fieldLabel(k)}</dt>
                                      <dd className="mt-0.5 text-ink-900 dark:text-ink-100">{fieldValue(v)}</dd>
                                    </div>
                                  ))}
                                </dl>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
              </tbody>
            </table>
            {!loading && !shown.length && (
              <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-ink-950/[0.05] text-ink-400 dark:bg-white/5">
                  <InboxIcon className="h-6 w-6" />
                </span>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.empty')}</p>
              </div>
            )}
          </div>
          {paged && onPage && paged.totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-950/[0.07] bg-[#f7f7f7] px-3 py-2 sm:flex-row sm:px-6 dark:border-white/[0.06] dark:bg-white/[0.02]" data-testid="table-pager">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                <b className="font-semibold text-slate-700 dark:text-slate-200">
                  {(current - 1) * perPage + 1}–{Math.min(current * perPage, total)}
                </b>{' '}
                / {total}
              </span>
              <div className="flex items-center gap-1">
                <PagerButton disabled={current <= 1} onClick={() => onPage(current - 1)} label={t('common.prev')}>
                  <ChevronLeftIcon className="h-4 w-4" />
                </PagerButton>
                {pages(current, paged.totalPages).map((p, i) =>
                  p === null ? (
                    <span key={`gap${i}`} className="px-1 text-slate-400">
                      …
                    </span>
                  ) : (
                    <PagerButton key={p} active={p === current} onClick={() => onPage(p)} label={String(p)}>
                      {p}
                    </PagerButton>
                  )
                )}
                <PagerButton disabled={current >= paged.totalPages} onClick={() => onPage(current + 1)} label={t('common.next')}>
                  <ChevronRightIcon className="h-4 w-4" />
                </PagerButton>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function PagerButton({ children, onClick, active, disabled, label }: { children: ReactNode; onClick: () => void; active?: boolean; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors disabled:pointer-events-none disabled:opacity-40 ${
        active ? 'bg-white text-ink-950 shadow-card dark:bg-white/15 dark:text-white dark:shadow-none' : 'text-ink-600 hover:bg-ink-950/[0.06] dark:text-ink-300 dark:hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}
