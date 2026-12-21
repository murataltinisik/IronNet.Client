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
        <header className="flex items-start justify-between gap-3 px-4 pb-1 pt-4">
          <div className="flex min-w-0 items-start gap-2.5">
            {icon && <span className="mt-px grid h-5 w-5 shrink-0 place-items-center text-ink-500 dark:text-ink-400 [&>svg]:h-[18px] [&>svg]:w-[18px]">{icon}</span>}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-ink-950 dark:text-white">{title}</h2>
              {description && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={`flex-1 ${flush ? (title ? 'pt-3' : '') : 'p-4'}`}>{children}</div>
      {footer && <footer className="flex flex-wrap justify-end gap-2 rounded-b-xl border-t border-ink-950/[0.07] bg-[#f7f7f7] px-4 py-3 dark:border-white/[0.06] dark:bg-white/[0.02]">{footer}</footer>}
    </section>
  )
}
