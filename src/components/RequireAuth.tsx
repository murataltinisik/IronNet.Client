import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import { EmptyState } from './EmptyState'
import { useSession } from '../app/hooks'
import { allowed } from '../auth/jwt'
import { useT } from '../i18n'

/** Signed-in routes: to the login page otherwise (and back here after signing in). */
export function RequireAuth() {
  const session = useSession()
  const location = useLocation()
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** A page the user's roles / permissions do not open: a message instead of a list of 403 errors. */
export function Guard({ need, children }: { need?: { roles?: string[]; permission?: string }; children: React.ReactNode }) {
  const t = useT()
  const session = useSession()
  if (!allowed(session, need))
    return (
      <EmptyState
        icon={LockClosedIcon}
        tone="rose"
        title={t('common.forbiddenTitle')}
        description={t('common.forbidden')}
        action={
          <Link to="/" className="inline-flex h-10 items-center rounded-xl bg-ink-900 px-4 text-sm font-medium text-white hover:bg-ink-800">
            {t('shell.home')}
          </Link>
        }
      />
    )
  return <>{children}</>
}
