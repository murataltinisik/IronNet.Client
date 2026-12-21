import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDoubleRightIcon } from '@heroicons/react/20/solid'
import { useGetSystemInfoQuery } from '../../api/endpoints/system'
import type { SidebarTone } from '../../app/uiSlice'
import { useCan } from '../../app/hooks'
import { useT } from '../../i18n'
import { useMenu } from './menu'

/**
 * The menu on the left, between the top bar and the page. `compact` shows icons only (labels as
 * tooltips); `tone` is the light grey menu or the dark (`navy`) one that runs on from the top bar. On small screens the same menu opens as a drawer.
 */
export function Sidebar({ compact, tone, onNavigate, onExpand }: { compact: boolean; tone: SidebarTone; onNavigate?: () => void; onExpand?: () => void }) {
  const t = useT()
  const menu = useMenu()
  const navy = tone === 'navy'
  // Compact labels float beside the rail; the scrolling menu would cut off an absolute tooltip.
  const [tip, setTip] = useState<{ label: string; top: number; left: number } | null>(null)
  return (
    <div className={`flex h-full flex-col ${navy ? 'text-ink-100' : 'text-ink-700 dark:text-ink-300'}`}>
      <nav className="thin-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-4 pt-2">
        {menu.map(({ group, items }, i) => (
          <div key={group} className={i ? 'mt-4' : ''}>
            {compact ? (
              i > 0 && <div className={`mx-3 mb-3 border-t ${navy ? 'border-white/10' : 'border-ink-950/10 dark:border-white/10'}`} />
            ) : (
              i > 0 && <div className={`px-2.5 pb-1 text-xs font-medium ${navy ? 'text-white/45' : 'text-ink-500 dark:text-ink-400'}`}>{t(`nav.group.${group}`)}</div>
            )}
            <ul className={compact ? 'space-y-1' : 'space-y-px'}>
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
                        'group relative flex items-center text-[13px] font-medium transition-colors duration-100',
                        compact ? 'mx-auto h-10 w-10 justify-center rounded-lg' : 'h-8 gap-2.5 rounded-lg px-2.5',
                        isActive
                          ? navy
                            ? 'bg-white/[0.14] text-white'
                            : 'bg-white text-ink-950 shadow-card dark:bg-white/10 dark:text-white dark:shadow-none'
                          : navy
                            ? 'text-white/70 hover:bg-white/[0.07] hover:text-white'
                            : 'text-ink-700 hover:bg-ink-950/[0.05] hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                      ].join(' ')
                    }
                  >
                    <n.icon className={`shrink-0 ${compact ? 'h-5 w-5' : 'h-[18px] w-[18px]'}`} />
                    {!compact && <span className="truncate">{t(n.label)}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {onExpand && (
        <button type="button" onClick={onExpand} className={`mx-auto mb-1 grid h-9 w-9 place-items-center rounded-lg ${navy ? 'text-white/50 hover:bg-white/10 hover:text-white' : 'text-ink-400 hover:bg-ink-950/5 hover:text-ink-900 dark:hover:bg-white/10 dark:hover:text-white'}`} aria-label={t('shell.expand')} title={t('shell.expand')}>
          <ChevronDoubleRightIcon className="h-4 w-4" />
        </button>
      )}
      <ApiStatus compact={compact} navy={navy} />
      {tip && (
        <span className="pointer-events-none fixed z-[60] -translate-y-1/2 animate-fade-in whitespace-nowrap rounded-md bg-[#1a1a1a] px-2 py-1 text-xs font-medium text-white shadow-lift ring-1 ring-white/10" style={{ top: tip.top, left: tip.left }}>
          {tip.label}
        </span>
      )}
    </div>
  )
}

/** Whether the API answers, and its version. GetSystemInfoQuery is for SUPER_ADMIN only: other users see no status. */
function ApiStatus({ compact, navy }: { compact: boolean; navy: boolean }) {
  const t = useT()
  const canInfo = useCan({ roles: ['SUPER_ADMIN'] })
  const info = useGetSystemInfoQuery(undefined, { pollingInterval: 60000, skip: !canInfo })
  const ok = !!info.data && info.data.database.isConnected
  if (!canInfo) return null
  const dot = (
    <span className="relative flex h-2 w-2 shrink-0">
      {ok && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${ok ? 'bg-emerald-500' : 'bg-rose-500'}`} />
    </span>
  )
  if (compact)
    return (
      <div className="flex justify-center py-4" title={ok ? t('shell.online') : t('shell.offline')}>
        {dot}
      </div>
    )
  return (
    <div className={`border-t p-2 ${navy ? 'border-white/10' : 'border-ink-950/10 dark:border-white/10'}`}>
      <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5">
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
