import { useMemo, useState, type ReactNode } from 'react'
import { Alert } from 'gold-ui-kit'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/20/solid'
import { InboxIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'
import type { Paginate } from '../api/types'
import { errorText } from '../api/errors'
import { useT } from '../i18n'

export interface Column<T> {
  key: string
  title?: ReactNode
  dataIndex?: string
  align?: 'start' | 'center' | 'end'
  render?: (row: T) => ReactNode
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

/**
 * A list from the API in a card: a quick filter over the rows on screen (the API's list routes take
 * no search term), the rows, the total and paging, and the API's error message. Its own table rather
 * than the kit's: sticky header, row hover and skeleton rows that match the rest of the panel.
 */
export function DataTable<T extends object>({ columns, data, loading, error, uniqueKey = 'id', page, size, onPage, toolbar }: Props<T>) {
  const t = useT()
  const [filter, setFilter] = useState('')
  const rows = Array.isArray(data) ? data : (data?.items ?? [])
  const paged = data && !Array.isArray(data) ? data : null
  const shown = useMemo(() => {
    const q = fold(filter.trim())
    if (!q) return rows
    return rows.filter((r) => fold(Object.values(r).filter((v) => typeof v === 'string' || typeof v === 'number').join(' ')).includes(q))
  }, [rows, filter])
  const total = paged?.totalItems ?? rows.length
  const current = page ?? paged?.pageIndex ?? 1
  const perPage = size ?? paged?.pageSize ?? rows.length
  const cell = (row: T, c: Column<T>): ReactNode => (c.render ? c.render(row) : String((row as Record<string, unknown>)[c.dataIndex ?? c.key] ?? '—'))

  return (
    <div className="space-y-3">
      {error && <Alert color="danger" variant="filled" title={t('common.loadFailed')} description={errorText(error, t('common.loadFailed'))} />}
      <section className="surface">
        <div className="relative z-10 flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <label className="group flex h-10 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm transition-all focus-within:border-mint-400 focus-within:ring-4 focus-within:ring-mint-500/10 sm:max-w-xs dark:border-white/10 dark:bg-white/5">
            <MagnifyingGlassIcon className="h-4 w-4 shrink-0 text-slate-400 group-focus-within:text-mint-500" />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t('common.filterPage')} className="w-full bg-transparent outline-none placeholder:text-slate-400" data-testid="table-filter" />
          </label>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            {toolbar}
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-mint-500" />
              {t('common.total', { count: total })}
            </span>
          </div>
        </div>
        {/* Only the table clips to the rounded corners: the toolbar's drop-downs must not be cut off. */}
        <div className="overflow-hidden rounded-b-2xl border-t border-slate-100 dark:border-white/[0.06]">
          <div className="table-scroll thin-scroll overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} className={`sticky top-0 whitespace-nowrap border-b border-slate-100 bg-slate-50/80 px-4 py-2.5 ${ALIGN[c.align ?? 'start']} text-[11px] font-semibold uppercase tracking-wider text-slate-500 backdrop-blur dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-slate-400`}>
                      {c.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 6 }, (_, i) => (
                      <tr key={i}>
                        {columns.map((c) => (
                          <td key={c.key} className="border-b border-slate-100 px-4 py-3.5 dark:border-white/[0.04]">
                            <span className="block h-3.5 animate-pulse rounded-full bg-slate-100 dark:bg-white/10" style={{ width: `${45 + ((i * 7 + c.key.length * 11) % 45)}%` }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : shown.map((row, i) => (
                      <tr key={String((row as Record<string, unknown>)[uniqueKey] ?? i)} className="group transition-colors hover:bg-mint-50/40 dark:hover:bg-white/[0.03]">
                        {columns.map((c, ci) => (
                          <td key={c.key} className={`border-b border-slate-100 px-4 py-3 align-middle ${ALIGN[c.align ?? 'start']} text-slate-600 group-last:border-b-0 dark:border-white/[0.04] dark:text-slate-300 ${ci === 0 ? 'font-medium text-ink-950 dark:text-white' : ''}`}>
                            {cell(row, c)}
                          </td>
                        ))}
                      </tr>
                    ))}
              </tbody>
            </table>
            {!loading && !shown.length && (
              <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
                  <InboxIcon className="h-6 w-6" />
                </span>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.empty')}</p>
              </div>
            )}
          </div>
          {paged && onPage && paged.totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row dark:border-white/[0.06]" data-testid="table-pager">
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
        active ? 'bg-ink-950 text-white shadow-sm dark:bg-mint-500 dark:text-ink-950' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}
