import { lazy, Suspense, type ComponentType } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Spinner } from 'gold-ui-kit'
import { NAV } from './app/nav'
import { Layout } from './components/Layout'
import { Guard, RequireAuth } from './components/RequireAuth'
import { useSession } from './app/hooks'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
// Every screen is its own chunk: the first load only brings the sign-in page and the frame.
const page = <K extends string>(load: () => Promise<Record<K, () => React.JSX.Element>>, name: K) => lazy(() => load().then((m) => ({ default: m[name] })))
const DashboardPage = page(() => import('./pages/DashboardPage'), 'DashboardPage')
const ProfilePage = page(() => import('./pages/ProfilePage'), 'ProfilePage')
const SettingsPage = page(() => import('./pages/SettingsPage'), 'SettingsPage')
const UsersPage = page(() => import('./pages/UsersPage'), 'UsersPage')
const RolesPage = page(() => import('./pages/accessPages'), 'RolesPage')
const PermissionsPage = page(() => import('./pages/accessPages'), 'PermissionsPage')
const MetaDataKeysPage = page(() => import('./pages/accessPages'), 'MetaDataKeysPage')
const AssignmentsPage = page(() => import('./pages/AssignmentsPage'), 'AssignmentsPage')
const UserMetaDataPage = page(() => import('./pages/UserMetaDataPage'), 'UserMetaDataPage')
const ApiKeysPage = page(() => import('./pages/ApiKeysPage'), 'ApiKeysPage')
const AuditLogsPage = page(() => import('./pages/AuditLogsPage'), 'AuditLogsPage')
const LogsPage = page(() => import('./pages/LogsPage'), 'LogsPage')
const LoginHistoryPage = page(() => import('./pages/HistoryPages'), 'LoginHistoryPage')
const SessionsPage = page(() => import('./pages/HistoryPages'), 'SessionsPage')
const VerificationCodesPage = page(() => import('./pages/HistoryPages'), 'VerificationCodesPage')
const BlacklistPage = page(() => import('./pages/BlacklistPage'), 'BlacklistPage')
const BackupsPage = page(() => import('./pages/BackupsPage'), 'BackupsPage')

const PAGES: Record<string, ComponentType> = {
  '/': DashboardPage,
  '/profile': ProfilePage,
  '/settings': SettingsPage,
  '/users': UsersPage,
  '/roles': RolesPage,
  '/permissions': PermissionsPage,
  '/assignments': AssignmentsPage,
  '/sessions': SessionsPage,
  '/api-keys': ApiKeysPage,
  '/metadata-keys': MetaDataKeysPage,
  '/user-metadata': UserMetaDataPage,
  '/audit-logs': AuditLogsPage,
  '/logs': LogsPage,
  '/login-history': LoginHistoryPage,
  '/verification-codes': VerificationCodesPage,
  '/blacklist': BlacklistPage,
  '/backups': BackupsPage
}

/** Signed-out pages, and every menu page behind its role / permission guard. */
export function App() {
  const session = useSession()
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            {NAV.map((n) => {
              const Page = PAGES[n.path]!
              return (
                <Route
                  key={n.path}
                  path={n.path}
                  element={
                    <Guard need={n.need}>
                      <Suspense fallback={<Spinner size={24} />}>
                        <Page />
                      </Suspense>
                    </Guard>
                  }
                />
              )
            })}
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
