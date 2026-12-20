import type { LayoutMode } from '../../app/uiSlice'

/** A tiny drawing of each layout for the customizer. */
export function LayoutPreview({ mode }: { mode: LayoutMode }) {
  const bar = 'rounded-sm bg-slate-200 dark:bg-white/15'
  return (
    <div className="flex h-16 flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-ink-950">
      <div className="flex h-3 shrink-0 items-center gap-1 bg-ink-800 px-1.5">
        <span className="h-1.5 w-1.5 rounded-sm bg-mint-400" />
      </div>
      {mode === 'topnav' && (
        <div className="flex h-2.5 shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-1.5 dark:border-white/10 dark:bg-ink-900">
          <span className={`h-1 w-3 ${bar}`} />
          <span className={`h-1 w-3 ${bar}`} />
          <span className={`h-1 w-3 ${bar}`} />
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        {mode !== 'topnav' && (
          <div className={`flex shrink-0 flex-col gap-1 border-r border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-ink-900 ${mode === 'compact' ? 'w-3 items-center' : 'w-8'}`}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-1 ${mode === 'compact' ? 'w-1' : 'w-full'} ${i === 0 ? 'rounded-sm bg-mint-400' : bar}`} />
            ))}
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1 p-1.5">
          <span className={`h-1.5 w-1/2 ${bar}`} />
          <div className="flex flex-1 gap-1">
            <span className="flex-1 rounded-sm bg-white shadow-sm dark:bg-ink-900" />
            <span className="flex-1 rounded-sm bg-white shadow-sm dark:bg-ink-900" />
          </div>
        </div>
      </div>
    </div>
  )
}
