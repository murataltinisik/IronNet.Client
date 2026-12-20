import { fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import { signedIn, signedOut } from '../auth/authSlice'
import { currentLanguage } from '../i18n'
import type { TokenPair } from './types'

interface StateWithAuth {
  auth: { accessToken: string | null; refreshToken: string | null }
}

// Same origin: Vite (development) and Nginx (deployment) forward /api to the IronNet Web API.
const raw = fetchBaseQuery({
  baseUrl: '/api/v1',
  prepareHeaders(headers, { getState }) {
    const token = (getState() as StateWithAuth).auth.accessToken
    if (token) headers.set('Authorization', `Bearer ${token}`)
    // The API answers (and words its errors) in this language.
    headers.set('Accept-Language', currentLanguage())
    return headers
  }
})

/** One refresh at a time: parallel requests that all got 401 wait for the same new token. */
let refreshing: Promise<void> | null = null

/**
 * Requests with the access token; on 401 the refresh token is exchanged once (the API rotates it)
 * and the request is sent again. When the refresh fails too, the user is signed out.
 */
export const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  if (refreshing) await refreshing
  let result = await raw(args, api, extra)
  const url = typeof args === 'string' ? args : args.url
  if (result.error?.status !== 401 || url.startsWith('/auth/')) return result

  const refreshToken = (api.getState() as StateWithAuth).auth.refreshToken
  if (!refreshToken) {
    api.dispatch(signedOut())
    return result
  }
  refreshing ??= (async () => {
    const r = await raw({ url: '/auth/refresh-token', method: 'POST', body: { refreshToken } }, api, extra)
    if (r.data) api.dispatch(signedIn(r.data as TokenPair))
    else api.dispatch(signedOut())
  })().finally(() => {
    refreshing = null
  })
  await refreshing
  if ((api.getState() as StateWithAuth).auth.accessToken) result = await raw(args, api, extra)
  return result
}
