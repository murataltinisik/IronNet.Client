/** What the client needs from the access token (the API puts it there: ClaimsBuilderService). */
export interface Session {
  userId: string
  username: string
  email: string
  firstName: string
  lastName: string
  roles: string[]
  permissions: string[]
  /** Expiry, seconds since the epoch. */
  exp: number
}

// .NET writes the short JWT names (role, nameid…) but older setups keep the long claim URIs.
const CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/'
const ROLE = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'

const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : v == null ? [] : [String(v)])

export function decodeToken(token: string): Session | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const json = decodeURIComponent(
      atob(part.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    )
    const p = JSON.parse(json) as Record<string, unknown>
    const pick = (...keys: string[]) => keys.map((k) => p[k]).find((v) => v != null)
    return {
      userId: String(pick('nameid', 'sub', `${CLAIM}nameidentifier`) ?? ''),
      username: String(pick('unique_name', 'name', `${CLAIM}name`) ?? ''),
      email: String(pick('email', `${CLAIM}emailaddress`) ?? ''),
      firstName: String(pick('given_name', `${CLAIM}givenname`) ?? ''),
      lastName: String(pick('family_name', `${CLAIM}surname`) ?? ''),
      roles: list(pick('role', ROLE)),
      permissions: list(p['permission']),
      exp: Number(p['exp'] ?? 0)
    }
  } catch {
    return null
  }
}

/**
 * Mirrors the API's AuthorizationBehavior: with roles listed the user needs one of them, with a
 * permission listed the user needs it too. The menu hides what the API would refuse anyway.
 */
export function allowed(session: Session | null, need?: { roles?: string[]; permission?: string }): boolean {
  if (!session) return false
  if (!need) return true
  if (need.roles?.length && !need.roles.some((r) => session.roles.includes(r))) return false
  if (need.permission && !session.permissions.includes(need.permission)) return false
  return true
}
