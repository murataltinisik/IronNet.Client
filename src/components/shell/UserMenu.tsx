import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightOnRectangleIcon, Cog6ToothIcon, SwatchIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { useSession } from '../../app/hooks'
import { useT } from '../../i18n'
import { initials, useDismiss } from './menu'

export function Avatar({ size = 'md' }: { size?: 'md' | 'lg' | 'xl' }) {
  const s = useSession()
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-mint-300 to-mint-600 font-semibold text-ink-950 ring-2 ring-white dark:ring-white/10 ${size === 'xl' ? 'h-24 w-24 text-2xl ring-4 ring-white dark:ring-ink-900' : size === 'lg' ? 'h-11 w-11 text-sm' : 'h-9 w-9 text-xs'}`}>
      {initials(s?.firstName, s?.lastName)}
    </span>
  )
}

/** The signed-in user in the header: name and role, with profile, settings, appearance and sign-out. */
export function UserMenu({ onCustomize, onSignOut }: { onCustomize: () => void; onSignOut: () => void }) {
  const t = useT()
  const s = useSession()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)
  const role = s?.roles[0]?.replace(/_/g, ' ').toLowerCase()
  const row = 'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-ink-800 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-slate-900/5 dark:hover:bg-white/10" aria-expanded={open} data-testid="user-menu">
        <Avatar />
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-sm font-semibold text-ink-950 dark:text-white">
            {s?.firstName} {s?.lastName}
          </span>
          <span className="block text-[11px] capitalize text-slate-500 dark:text-slate-400">{role}</span>
        </span>
        <ChevronDownIcon className="hidden h-4 w-4 text-slate-400 md:block" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 animate-rise overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift dark:border-white/10 dark:bg-ink-900">
          <div className="mesh flex items-center gap-3 bg-ink-950 p-4">
            <Avatar size="lg" />
            <div className="min-w-0 leading-tight">
              <div className="truncate font-semibold text-white">
                {s?.firstName} {s?.lastName}
              </div>
              <div className="truncate text-xs text-ink-200">{s?.email}</div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {s?.roles.map((r) => (
                  <span key={r} lang="en" className="rounded-full bg-mint-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-mint-300">
                    {r.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="p-2">
            <Link to="/profile" className={row} onClick={close}>
              <UserCircleIcon className="h-5 w-5" /> {t('nav.profile')}
            </Link>
            <Link to="/settings" className={row} onClick={close}>
              <Cog6ToothIcon className="h-5 w-5" /> {t('nav.settings')}
            </Link>
            <button type="button" className={row} onClick={() => (close(), onCustomize())}>
              <SwatchIcon className="h-5 w-5" /> {t('shell.customize')}
            </button>
          </div>
          <div className="border-t border-slate-100 p-2 dark:border-white/10">
            <button type="button" className={`${row} !text-rose-600 hover:!bg-rose-50 dark:hover:!bg-rose-500/10`} onClick={() => (close(), onSignOut())}>
              <ArrowRightOnRectangleIcon className="h-5 w-5" /> {t('auth.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
