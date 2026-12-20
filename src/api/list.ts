import type { PageArgs } from './types'

/**
 * A list route of the API: `<path>/page/{page}/size/{size}`, with the client's filter and sort as
 * query parameters (`?filter=…&sort=…`, IronNet's QueryFields). Empty ones are left out, so an API
 * without filtering answers as before. `path` stays a plain string: IronNet Studio's client sync
 * finds the routes the client already calls by their literal paths.
 */
export function listQuery(path: string, { page, size, filter, sort }: PageArgs, params?: Record<string, unknown>) {
  const query = Object.fromEntries(Object.entries({ ...params, filter: filter || undefined, sort: sort || undefined }).filter(([, v]) => v !== undefined && v !== ''))
  const url = `${path}/page/${page}/size/${size}`
  return Object.keys(query).length ? { url, params: query } : { url }
}
