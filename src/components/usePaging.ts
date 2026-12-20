import { useEffect, useState } from 'react'

/** A text value in an IronNet filter: single quotes, a quote inside is doubled. */
export const quote = (value: string) => `'${value.replace(/'/g, "''")}'`

/** The search term as "any of these text fields contains it" (QueryFields names of the list). */
function searchFilter(fields: string[], term: string): string {
  const v = quote(term)
  const parts = fields.map((f) => `${f} contains ${v}`)
  return parts.length > 1 ? `(${parts.join(' or ')})` : (parts[0] ?? '')
}

/**
 * Page, search, filter and sort of a list. The API's pages start at 1 and hold at most 100 items;
 * search, filter and sort go to the API (`?filter=&sort=`), so they cover every page, not only the
 * rows on screen. `search` lists the text fields a search term looks in; without it the table's
 * search box only filters the rows on screen.
 */
export function usePaging(size = 20, options: { search?: string[] } = {}) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('')

  // A request per pause in typing, not per key.
  useEffect(() => {
    const id = setTimeout(() => setTerm(search.trim()), 300)
    return () => clearTimeout(id)
  }, [search])
  // Any change of what the list shows starts again at its first page.
  useEffect(() => setPage(1), [term, filter, sort])

  const fields = options.search
  const composed = [fields?.length && term ? searchFilter(fields, term) : '', filter.trim() ? `(${filter.trim()})` : ''].filter(Boolean).join(' and ')
  const args = { page, size, ...(composed ? { filter: composed } : {}), ...(sort ? { sort } : {}) }

  return {
    page,
    size,
    setPage,
    args,
    /** Spread on DataTable: paging plus the API-side search, filter and sort. */
    table: {
      page,
      size,
      onPage: setPage,
      sort,
      onSort: setSort,
      search: fields?.length ? { value: search, onChange: setSearch } : undefined,
      filter: { value: filter, onApply: setFilter }
    }
  }
}
