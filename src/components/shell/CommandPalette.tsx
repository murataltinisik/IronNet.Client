import { useEffect, useMemo, useRef, useState, type ComponentType, type SVGProps } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from 'gold-ui-kit'
import { ArrowRightOnRectangleIcon, LanguageIcon, MagnifyingGlassIcon, MoonIcon, SwatchIcon, ViewColumnsIcon } from '@heroicons/react/24/outline'
import { useAppDispatch } from '../../app/hooks'
import { uiChanged, type LayoutMode } from '../../app/uiSlice'
import { currentLanguage, setLanguage, useT } from '../../i18n'
import { useMenu } from './menu'
import { describe } from './TopNav'

type Entry = { id: string; label: string; hint?: string; section: 'pages' | 'actions'; icon: ComponentType<SVGProps<SVGSVGElement>>; run: () => void }

const fold = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i')

/** Ctrl/⌘ K: jump to any page the user may open, or run a frame action, by typing. */
export function CommandPalette({ open, onClose, onCustomize, onSignOut }: { open: boolean; onClose: () => void; onCustomize: () => void; onSignOut: () => void }) {
  const t = useT()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { toggleTheme } = useTheme()
  const menu = useMenu()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  const entries = useMemo<Entry[]>(() => {
    const pages: Entry[] = menu.flatMap((g) =>
      g.items.map((n) => ({ id: n.path, label: t(n.label), hint: t(describe(n)), section: 'pages' as const, icon: n.icon, run: () => navigate(n.path) }))
    )
    const layout = (l: LayoutMode): Entry => ({
      id: `layout-${l}`,
      label: t('shell.useLayout', { name: t(`shell.layouts.${l}`) }),
      section: 'actions',
      icon: ViewColumnsIcon,
      run: () => dispatch(uiChanged({ layout: l }))
    })
    const actions: Entry[] = [
      { id: 'theme', label: t('shell.toggleTheme'), section: 'actions', icon: MoonIcon, run: () => toggleTheme?.() },
      { id: 'customize', label: t('shell.customize'), section: 'actions', icon: SwatchIcon, run: onCustomize },
      { id: 'language', label: t('shell.switchLanguage'), section: 'actions', icon: LanguageIcon, run: () => setLanguage(currentLanguage() === 'tr' ? 'en' : 'tr') },
      layout('sidebar'),
      layout('compact'),
      layout('topnav'),
      { id: 'logout', label: t('auth.logout'), section: 'actions', icon: ArrowRightOnRectangleIcon, run: onSignOut }
    ]
    return [...pages, ...actions]
  }, [menu, t, navigate, dispatch, toggleTheme, onCustomize, onSignOut])

  const shown = useMemo(() => {
    const q = fold(query.trim())
    return q ? entries.filter((e) => fold(`${e.label} ${e.hint ?? ''}`).includes(q)) : entries
  }, [entries, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setIndex(0)
    }
  }, [open])
  useEffect(() => setIndex(0), [query])
  useEffect(() => {
    list.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [index])

  if (!open) return null
  const choose = (e?: Entry) => {
    if (!e) return
    onClose()
    e.run()
  }
  let n = -1
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" data-testid="command-palette">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl animate-rise overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-ink-900">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-white/10">
          <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setIndex((i) => Math.min(i + 1, shown.length - 1)))
              else if (e.key === 'ArrowUp') (e.preventDefault(), setIndex((i) => Math.max(i - 1, 0)))
              else if (e.key === 'Enter') (e.preventDefault(), choose(shown[index]))
              else if (e.key === 'Escape') onClose()
            }}
            placeholder={t('shell.searchPlaceholder')}
            className="h-14 w-full bg-transparent text-[15px] text-slate-800 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <kbd className="rounded-md border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-white/10">ESC</kbd>
        </div>
        <ul ref={list} className="thin-scroll max-h-[55vh] overflow-y-auto p-2">
          {shown.length === 0 && <li className="px-3 py-10 text-center text-sm text-slate-400">{t('shell.noMatch')}</li>}
          {(['pages', 'actions'] as const).map((section) => {
            const items = shown.filter((e) => e.section === section)
            if (!items.length) return null
            return (
              <li key={section}>
                <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{t(`shell.${section}`)}</div>
                <ul>
                  {items.map((e) => {
                    n += 1
                    const i = n
                    return (
                      <li key={e.id}>
                        <button
                          type="button"
                          data-index={i}
                          onMouseMove={() => setIndex(i)}
                          onClick={() => choose(e)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === index ? 'bg-ink-50 dark:bg-white/10' : ''}`}
                        >
                          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${i === index ? 'bg-ink-800 text-mint-400' : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-300'}`}>
                            <e.icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-800 dark:text-white">{e.label}</span>
                            {e.hint && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{e.hint}</span>}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-400 dark:border-white/10 dark:bg-white/5">
          <span>
            <kbd className="font-mono">↑↓</kbd> {t('shell.navigate')}
          </span>
          <span>
            <kbd className="font-mono">↵</kbd> {t('shell.open')}
          </span>
        </div>
      </div>
    </div>
  )
}
