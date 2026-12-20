import type { ComponentType, SVGProps } from 'react'
import {
  ArchiveBoxIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  ComputerDesktopIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  FingerPrintIcon,
  HomeIcon,
  IdentificationIcon,
  KeyIcon,
  LinkIcon,
  NoSymbolIcon,
  ShieldCheckIcon,
  TagIcon,
  UserCircleIcon,
  UsersIcon
} from '@heroicons/react/24/outline'

export interface NavItem {
  path: string
  /** i18n key of the menu label. */
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** What the list endpoint of the page needs (the same attributes as on the API's query). */
  need?: { roles?: string[]; permission?: string }
  group: 'main' | 'access' | 'data' | 'system'
}

const SA = ['SUPER_ADMIN']
const SASM = ['SUPER_ADMIN', 'SYSTEM_MANAGER']
const SAUM = ['SUPER_ADMIN', 'USER_MANAGER']

export const NAV: NavItem[] = [
  { path: '/', label: 'nav.dashboard', icon: HomeIcon, group: 'main' },
  { path: '/profile', label: 'nav.profile', icon: UserCircleIcon, group: 'main' },
  { path: '/settings', label: 'nav.settings', icon: Cog6ToothIcon, group: 'main' },

  { path: '/users', label: 'nav.users', icon: UsersIcon, group: 'access', need: { roles: SASM, permission: 'Users.List' } },
  { path: '/roles', label: 'nav.roles', icon: ShieldCheckIcon, group: 'access', need: { roles: SA, permission: 'Roles.List' } },
  { path: '/permissions', label: 'nav.permissions', icon: FingerPrintIcon, group: 'access', need: { roles: SA, permission: 'Permissions.List' } },
  { path: '/assignments', label: 'nav.assignments', icon: LinkIcon, group: 'access', need: { roles: SA } },
  { path: '/sessions', label: 'nav.sessions', icon: ComputerDesktopIcon, group: 'access', need: { roles: SAUM, permission: 'Sessions.View' } },
  { path: '/api-keys', label: 'nav.apiKeys', icon: KeyIcon, group: 'access', need: { roles: SA, permission: 'ApiKeys.View' } },

  { path: '/metadata-keys', label: 'nav.metaDataKeys', icon: TagIcon, group: 'data', need: { roles: SASM } },
  { path: '/user-metadata', label: 'nav.userMetaData', icon: IdentificationIcon, group: 'data', need: { roles: SASM, permission: 'UserMetaData.Delete' } },

  { path: '/audit-logs', label: 'nav.auditLogs', icon: ClipboardDocumentListIcon, group: 'system', need: { roles: SA, permission: 'AuditLogs.View' } },
  { path: '/logs', label: 'nav.logs', icon: DocumentTextIcon, group: 'system', need: { roles: SA, permission: 'Logs.List' } },
  { path: '/login-history', label: 'nav.loginHistory', icon: ClockIcon, group: 'system', need: { roles: SA } },
  { path: '/verification-codes', label: 'nav.verificationCodes', icon: FingerPrintIcon, group: 'system', need: { roles: SA, permission: 'VerificationCodes.List' } },
  { path: '/blacklist', label: 'nav.blacklist', icon: NoSymbolIcon, group: 'system', need: { roles: SASM, permission: 'BlackListIps.View' } },
  { path: '/backups', label: 'nav.backups', icon: ArchiveBoxIcon, group: 'system', need: { roles: SASM, permission: 'Backups.List' } }
]

export const ROLES = { SA, SASM, SAUM }
