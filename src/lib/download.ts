/** File name from Content-Disposition (RFC 5987 filename* first). */
function fileNameOf(response: Response, fallback: string): string {
  const header = response.headers.get('Content-Disposition') ?? ''
  const star = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(header)?.[1]
  if (star) return decodeURIComponent(star.replace(/"/g, ''))
  return /filename="?([^";]+)"?/i.exec(header)?.[1] ?? fallback
}

/**
 * Saves a file answer (export, backup) in the browser. Used as RTK Query's responseHandler, so the
 * download goes through the same auth (and token refresh) as every other request; nothing
 * non-serializable ends up in the store.
 */
export function saveResponse(fallback: string) {
  return async (response: Response): Promise<null | unknown> => {
    if (!response.ok) {
      const text = await response.text()
      try {
        return JSON.parse(text)
      } catch {
        return text
      }
    }
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileNameOf(response, fallback)
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return null
  }
}
