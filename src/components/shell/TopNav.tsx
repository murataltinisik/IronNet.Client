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
    <nav className="hidden shrink-0 items-center gap-1 border-b border-ink-950/[0.07] bg-white px-6 py-2 lg:flex dark:border-white/[0.06] dark:bg-[#1c1c1c]">
      {main.map((n) => (
        <NavLink key={n.path} to={n.path} end={n.path === '/'} className={({ isActive }) => item(isActive)}>
          <n.icon className="h-[18px] w-[18px]" />
          {t(n.label)}
        </NavLink>
      ))}
      <span className="mx-1.5 h-5 w-px bg-ink-950/10 dark:bg-white/10" />
      {menu
        .filter((g) => g.group !== 'main')
        .map((g) => (
          <GroupMenu key={g.group} group={g} />
        ))}
    </nav>
  )
}

const item = (active: boolean) =>
  // Tabs on a white strip: the open page on a grey tile, the others plain.
  `flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors ${
    active
      ? 'bg-ink-950/[0.07] text-ink-950 dark:bg-white/10 dark:text-white'
      : 'text-ink-600 hover:bg-ink-950/[0.04] hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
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
        <div className="absolute left-0 top-full z-40 mt-2 w-[22rem] animate-rise rounded-xl bg-white p-1.5 shadow-lift ring-1 ring-ink-950/10 dark:bg-[#202020] dark:ring-white/10">
          {group.items.map((n) => (
            <NavLink
              key={n.path}
              to={n.path}
              onClick={close}
              className={({ isActive }) => `flex gap-3 rounded-lg p-2 transition-colors ${isActive ? 'bg-ink-950/[0.06] dark:bg-white/10' : 'hover:bg-ink-950/[0.04] dark:hover:bg-white/5'}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-950/[0.05] text-ink-700 dark:bg-white/10 dark:text-ink-200">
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
