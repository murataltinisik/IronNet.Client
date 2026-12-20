import { goldToast } from 'gold-ui-kit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'
import { errorText } from '../api/errors'

/**
 * Runs a mutation (its `.unwrap()` promise) and reports the outcome as a toast: the success text,
 * or the API's own error message. Returns the result, or undefined when it failed.
 */
export async function run<T>(call: Promise<T>, ok: string | null, fail: string, action?: { label: string; onClick(): void }): Promise<T | undefined> {
  try {
    const result = await call
    if (ok) goldToast.success(ok, action ? { action } : undefined)
    return result
  } catch (e) {
    goldToast.error(errorText(e as FetchBaseQueryError | SerializedError, fail))
    return undefined
  }
}
