import { currentLanguage } from '../i18n'

const locale = () => (currentLanguage() === 'tr' ? 'tr-TR' : 'en-US')

export const formatDate = (value: string | null | undefined) => (value ? new Date(value).toLocaleString(locale()) : '—')

export const formatBytes = (bytes: number | null | undefined) => {
  if (bytes == null) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  let n = bytes
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(i ? 1 : 0)} ${units[i]}`
}

/** <input type="datetime-local"> value → ISO (UTC) for the API; empty → null. */
export const toIso = (local: string) => (local ? new Date(local).toISOString() : null)
