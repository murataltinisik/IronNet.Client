import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'
import type { ApiErrorBody } from './types'

/** The message of a failed request: the API's own (localized) text, its validation errors, or the HTTP status. */
export function errorText(error: FetchBaseQueryError | SerializedError | undefined, fallback: string): string {
  if (!error) return fallback
  if ('status' in error) {
    const body = error.data as ApiErrorBody | undefined
    const message = body?.Message ?? body?.message
    const errors = body?.Errors ?? body?.errors
    if (errors?.length) return [message, ...errors].filter(Boolean).join('\n')
    if (message) return message
    if (error.status === 'FETCH_ERROR') return `${fallback} (API unreachable)`
    return `${fallback} (${error.status})`
  }
  return error.message ?? fallback
}
