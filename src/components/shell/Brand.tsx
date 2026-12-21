/** The product mark: a small rounded tile with the initial, and the name. */
export function Brand({ compact = false, tone = 'dark' }: { compact?: boolean; tone?: 'dark' | 'light' }) {
  const name = document.title.replace(/ Admin$/, '')
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-mint-300 to-mint-600 text-sm font-bold text-ink-950 shadow-sm">{name.slice(0, 1).toUpperCase()}</span>
      {!compact && (
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className={`truncate text-sm font-semibold tracking-tight ${tone === 'dark' ? 'text-white' : 'text-ink-950 dark:text-white'}`}>{name}</span>
          <span lang="en" className={`rounded px-1 text-[10px] font-semibold uppercase tracking-wider ${tone === 'dark' ? 'bg-white/10 text-white/60' : 'bg-ink-950/[0.06] text-ink-500 dark:bg-white/10 dark:text-ink-300'}`}>
            Admin
          </span>
        </span>
      )}
    </div>
  )
}
