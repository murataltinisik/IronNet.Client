import { useCallback, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { useT } from '../../i18n'
import { useDismiss, useMenu, type MenuGroup } from './menu'

/** The "top menu" layout: general pages as links, the other groups as drop-downs. */
export function TopNav() {
  const t = useT()
  const menu = useMenu()
  const main = menu.find((g) => g.group === 'main')?.items ?? []
  return (
    <nav className="hidden shrink-0 items-center gap-1.5 px-6 pb-2 lg:flex">
      {main.map((n) => (
        <NavLink key={n.path} to={n.path} end={n.path === '/'} className={({ isActive }) => item(isActive)}>
          <n.icon className="h-[18px] w-[18px]" />
          {t(n.label)}
        </NavLink>
      ))}
      <span className="mx-1.5 h-6 w-px bg-ink-200 dark:bg-white/10" />
      {menu
        .filter((g) => g.group !== 'main')
        .map((g) => (
          <GroupMenu key={g.group} group={g} />
        ))}
    </nav>
  )
}

const item = (active: boolean) =>
  // Pills: the open page filled in ink, the others white on the canvas.
  `flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
    active
      ? 'bg-ink-950 text-white shadow-md shadow-ink-950/15 dark:bg-white dark:text-ink-950'
      : 'bg-white text-ink-600 shadow-sm ring-1 ring-ink-950/[0.05] hover:text-ink-950 dark:bg-white/[0.05] dark:text-ink-300 dark:ring-white/10 dark:hover:text-white'
  }`

function GroupMenu({ group }: { group: MenuGroup }) {
  const t = useT()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)
  const active = group.items.some((n) => n.path === pathname)
  return (
    <div ref={ref} className="relative">
      <button type="button" className={item(active || open)} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {t(`nav.group.${group.group}`)}
        <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-2 w-[22rem] animate-rise rounded-[22px] bg-white p-2 shadow-lift ring-1 ring-ink-950/[0.05] dark:bg-ink-900 dark:ring-white/10">
          {group.items.map((n) => (
            <NavLink
              key={n.path}
              to={n.path}
              onClick={close}
              className={({ isActive }) => `flex gap-3 rounded-2xl p-2.5 transition-colors ${isActive ? 'bg-ink-50 dark:bg-white/10' : 'hover:bg-ink-50 dark:hover:bg-white/5'}`}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-950 text-mint-400 dark:bg-white/10 dark:text-mint-300">
                <n.icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-800 dark:text-white">{t(n.label)}</span>
                <span className="block text-xs leading-snug text-slate-500 dark:text-slate-400">{t(describe(n))}</span>
              </span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

/** The page's one-line description: `nav.users` → `pages.users`. */
export const describe = (n: { label: string }) => n.label.replace(/^nav\./, 'pages.')
