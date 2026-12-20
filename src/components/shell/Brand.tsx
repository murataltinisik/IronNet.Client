/** The product mark: a rounded tile with the initial, and the name. */
export function Brand({ compact = false, tone = 'dark' }: { compact?: boolean; tone?: 'dark' | 'light' }) {
  const name = document.title.replace(/ Admin$/, '')
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-mint-300 to-mint-600 text-[15px] font-bold text-ink-950 shadow-lg shadow-mint-600/25">
        <span className="absolute -right-3 -top-3 h-7 w-7 rounded-full bg-white/30" />
        <span className="relative">{name.slice(0, 1).toUpperCase()}</span>
      </span>
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className={`block truncate text-[15px] font-semibold tracking-tight ${tone === 'dark' ? 'text-white' : 'text-ink-950 dark:text-white'}`}>{name}</span>
          <span lang="en" className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">Admin</span>
        </span>
      )}
    </div>
  )
}
