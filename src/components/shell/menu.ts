import { useEffect, useMemo, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { NAV, type NavItem } from '../../app/nav'
import { useSession } from '../../app/hooks'
import { allowed } from '../../auth/jwt'

export const GROUPS = ['main', 'access', 'data', 'system'] as const
export type MenuGroup = { group: NavItem['group']; items: NavItem[] }

/** The menu, grouped: only the pages the signed-in user may open. */
export function useMenu(): MenuGroup[] {
  const session = useSession()
  return useMemo(
    () => GROUPS.map((group) => ({ group, items: NAV.filter((n) => n.group === group && allowed(session, n.need)) })).filter((g) => g.items.length > 0),
    [session]
  )
}

/** The menu entry of the open page. */
export function useCurrentPage(): NavItem | undefined {
  const { pathname } = useLocation()
  return NAV.find((n) => n.path === pathname)
}

/** Closes a pop-up on a click outside it or on Escape. */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [ref, open, close])
}

export const initials = (first?: string, last?: string) => `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?'
