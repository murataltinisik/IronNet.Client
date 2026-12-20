import { useState } from 'react'

/** Page state for a list: the API's pages start at 1 and hold at most 100 items. */
export function usePaging(size = 20) {
  const [page, setPage] = useState(1)
  return { page, size, setPage, args: { page, size } }
}
