import type { ComponentType, ReactNode, SVGProps } from 'react'

/** A friendly blank card: nothing chosen yet, nothing to show, or no access. */
export function EmptyState({ icon: Icon, title, description, action, tone = 'navy' }: { icon: ComponentType<SVGProps<SVGSVGElement>>; title: string; description?: string; action?: ReactNode; tone?: 'navy' | 'rose' }) {
  return (
    <div className="surface flex flex-col items-center px-6 py-14 text-center">
      <span className={`relative grid h-16 w-16 place-items-center rounded-2xl ${tone === 'rose' ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/10' : 'bg-gradient-to-br from-ink-50 to-white text-ink-700 ring-1 ring-inset ring-ink-100 dark:from-white/10 dark:to-transparent dark:text-ink-100 dark:ring-white/10'}`}>
        <span className={`absolute inset-0 -z-0 animate-ping rounded-2xl opacity-20 [animation-duration:2.5s] ${tone === 'rose' ? 'bg-rose-200' : 'bg-ink-200'}`} />
        <Icon className="relative h-7 w-7" />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-ink-950 dark:text-white">{title}</h2>
      {description && <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
