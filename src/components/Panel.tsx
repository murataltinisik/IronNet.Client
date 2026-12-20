import type { ReactNode } from 'react'

/** A titled card for forms and details (gold-ui-kit's Card shows a title and badges, not content). */
export function Panel({
  title,
  description,
  icon,
  actions,
  children,
  footer,
  className = '',
  flush = false
}: {
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  actions?: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
  /** No padding around the body (lists and tables reach the edges). */
  flush?: boolean
}) {
  return (
    <section className={`surface flex flex-col ${className}`}>
      {title && (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
          <div className="flex min-w-0 items-center gap-3">
            {icon && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ink-50 to-white text-ink-700 ring-1 ring-inset ring-ink-100 dark:from-white/10 dark:to-white/[0.02] dark:text-ink-100 dark:ring-white/10">{icon}</span>}
            <div className="min-w-0">
              <h2 className="truncate text-[15px] font-semibold text-ink-950 dark:text-white">{title}</h2>
              {description && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={`flex-1 ${flush ? '' : 'p-5'}`}>{children}</div>
      {footer && <footer className="flex flex-wrap justify-end gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-white/[0.06] dark:bg-white/[0.02]">{footer}</footer>}
    </section>
  )
}
