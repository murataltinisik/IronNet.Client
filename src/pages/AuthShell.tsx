import type { ReactNode } from 'react'
import { ClipboardDocumentCheckIcon, ServerStackIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import { Brand } from '../components/shell/Brand'
import { currentLanguage, setLanguage, useT } from '../i18n'

/** Signed-out pages: the brand on a navy panel (wide screens), the form on the right. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  const t = useT()
  const points = [
    { icon: ShieldCheckIcon, text: t('auth.brandPoints.security') },
    { icon: ClipboardDocumentCheckIcon, text: t('auth.brandPoints.audit') },
    { icon: ServerStackIcon, text: t('auth.brandPoints.ops') }
  ]
  return (
    <div className="grid min-h-screen p-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-3 lg:p-3">
      <aside className="mesh relative hidden overflow-hidden rounded-[28px] bg-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        {/* Soft light and a fine grid give the panel depth without an image to ship. */}
        <div className="dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-[26rem] w-[26rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[38rem] w-[38rem] rounded-full border border-white/[0.06]" />
        <div className="relative">
          <Brand />
        </div>
        <div className="relative max-w-lg">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-mint-400" />IronNet</span>
          <h2 className="bg-gradient-to-br from-white to-ink-200 bg-clip-text text-4xl font-bold leading-[1.1] tracking-tight text-transparent xl:text-5xl">{t('auth.brandTitle')}</h2>
          <p className="mt-4 text-lg text-ink-200">{t('auth.brandText')}</p>
          <ul className="mt-10 space-y-4">
            {points.map((p) => (
              <li key={p.text} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-ink-100 backdrop-blur">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-mint-300 to-mint-600 text-ink-950 shadow-lg shadow-mint-500/20">
                  <p.icon className="h-5 w-5" />
                </span>
                <span className="text-sm">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative text-xs text-ink-300">© {new Date().getFullYear()} · IronNet</div>
      </aside>

      <main className="flex flex-col lg:rounded-[28px] lg:bg-white lg:shadow-pane dark:lg:bg-white/[0.04]">
        <div className="flex items-center justify-between p-5 lg:justify-end">
          <span className="rounded-xl bg-ink-900 p-1.5 lg:hidden">
            <Brand compact />
          </span>
          <button type="button" onClick={() => setLanguage(currentLanguage() === 'tr' ? 'en' : 'tr')} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5">
            {currentLanguage() === 'tr' ? 'English' : 'Türkçe'}
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-16">
          <div className="w-full max-w-[400px] animate-rise">
            <h1 className="text-3xl font-bold tracking-tight text-ink-950 dark:text-white">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 border-t border-slate-100 pt-6 text-center text-sm text-slate-500 dark:border-white/10">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  )
}

export function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
      {children}
    </label>
  )
}
