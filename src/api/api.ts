import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from './baseQuery'

/** Cache tags: a change invalidates the lists that show it. */
export const TAGS = [
  'User',
  'Role',
  'Permission',
  'MetaDataKey',
  'UserMetaData',
  'UserSetting',
  'ApiKey',
  'AuditLog',
  'Log',
  'LoginHistory',
  'Session',
  'BlackListIp',
  'Backup',
  'VerificationCode',
  'System'
] as const

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: TAGS,
  // Every area adds its endpoints with api.injectEndpoints (src/api/endpoints).
  endpoints: () => ({})
})
