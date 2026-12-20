import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDoubleRightIcon } from '@heroicons/react/20/solid'
import { useGetSystemInfoQuery } from '../../api/endpoints/system'
import type { SidebarTone } from '../../app/uiSlice'
import { useT } from '../../i18n'
import { useMenu } from './menu'

/**
 * The menu on the left, in the rounded rail beside the page. `compact` shows icons only (labels as
 * tooltips); `tone` is a white rail or the dark (`navy`) one. On small screens the same menu opens as a drawer.
 */
export function Sidebar({ compact, tone, onNavigate, onExpand }: { compact: boolean; tone: SidebarTone; onNavigate?: () => void; onExpand?: () => void }) {
  const t = useT()
  const menu = useMenu()
  const navy = tone === 'navy'
  // Compact labels float beside the rail; the scrolling menu would cut off an absolute tooltip.
  const [tip, setTip] = useState<{ label: string; top: number; left: number } | null>(null)
  return (
    <div className={`flex h-full flex-col ${navy ? 'text-ink-100' : 'text-ink-600 dark:text-ink-300'}`}>
      <nav className={`thin-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-4 pt-2 ${compact ? 'px-3' : 'px-3'}`}>
        {menu.map(({ group, items }, i) => (
          <div key={group} className={i ? 'mt-6' : ''}>
            {compact ? (
              i > 0 && <div className={`mx-5 mb-4 border-t ${navy ? 'border-white/10' : 'border-ink-200 dark:border-white/10'}`} />
            ) : (
              <div className={`px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] ${navy ? 'text-ink-500' : 'text-ink-400 dark:text-ink-500'}`}>{t(`nav.group.${group}`)}</div>
            )}
            <ul className={compact ? 'space-y-2' : 'space-y-1'}>
              {items.map((n) => (
                <li key={n.path}>
                  <NavLink
                    to={n.path}
                    end={n.path === '/'}
                    onClick={onNavigate}
                    aria-label={t(n.label)}
                    onMouseEnter={
                      compact
                        ? (e) => {
                            const r = e.currentTarget.getBoundingClientRect()
                            setTip({ label: t(n.label), top: r.top + r.height / 2, left: r.right + 10 })
                          }
                        : undefined
                    }
                    onMouseLeave={compact ? () => setTip(null) : undefined}
                    className={({ isActive }) =>
                      [
                        'group relative flex items-center text-[13.5px] transition-all duration-150',
                        compact ? 'mx-auto h-12 w-12 justify-center rounded-2xl' : 'h-11 gap-3 rounded-2xl px-3',
                        isActive
                          ? navy
                            ? 'bg-white font-semibold text-ink-950 shadow-md shadow-black/20'
                            : 'bg-ink-950 font-semibold text-white shadow-md shadow-ink-950/15 dark:bg-white dark:text-ink-950'
                          : navy
                            ? 'text-ink-400 hover:bg-white/[0.08] hover:text-white'
                            : 'text-ink-500 hover:bg-ink-100 hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                      ].join(' ')
                    }
                  >
                    <n.icon className="h-[20px] w-[20px] shrink-0" />
                    {!compact && <span className="truncate">{t(n.label)}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {onExpand && (
        <button type="button" onClick={onExpand} className={`mx-auto mb-1 grid h-10 w-10 place-items-center rounded-full ${navy ? 'text-ink-400 hover:bg-white/10 hover:text-white' : 'text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-white/10 dark:hover:text-white'}`} aria-label={t('shell.expand')} title={t('shell.expand')} data-testid="sidebar-toggle">
          <ChevronDoubleRightIcon className="h-4 w-4" />
        </button>
      )}
      <ApiStatus compact={compact} navy={navy} />
      {tip && (
        <span className="pointer-events-none fixed z-[60] -translate-y-1/2 animate-fade-in whitespace-nowrap rounded-lg bg-ink-950 px-2.5 py-1.5 text-xs font-medium text-white shadow-lift" style={{ top: tip.top, left: tip.left }}>
          {tip.label}
        </span>
      )}
    </div>
  )
}

/** Whether the API answers, and its version: the system info route needs no sign-in. */
function ApiStatus({ compact, navy }: { compact: boolean; navy: boolean }) {
  const t = useT()
  const info = useGetSystemInfoQuery(undefined, { pollingInterval: 60000 })
  const ok = !!info.data && info.data.database.isConnected
  const dot = (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      {ok && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
      <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-rose-500'}`} />
    </span>
  )
  if (compact)
    return (
      <div className="flex justify-center py-4" title={ok ? t('shell.online') : t('shell.offline')}>
        {dot}
      </div>
    )
  return (
    <div className="p-3">
      <div className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${navy ? 'bg-white/[0.06]' : 'bg-ink-50 dark:bg-white/5'}`}>
        {dot}
        <div className="min-w-0 text-xs leading-tight">
          <div className={`font-medium ${navy ? 'text-white' : 'text-ink-700 dark:text-ink-200'}`}>{ok ? t('shell.online') : t('shell.offline')}</div>
          {info.data && (
            <div className="truncate text-ink-400">
              {info.data.application.name} v{info.data.application.version}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
