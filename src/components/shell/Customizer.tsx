import type { ReactNode } from 'react'
import { useTheme } from 'gold-ui-kit'
import { ArrowPathIcon, CheckIcon, MoonIcon, SunIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useAppDispatch, useUi } from '../../app/hooks'
import { uiChanged, uiReset, type ContentWidth, type LayoutMode, type SidebarTone } from '../../app/uiSlice'
import { useT } from '../../i18n'
import { LayoutPreview } from './LayoutPreview'

const LAYOUTS: LayoutMode[] = ['sidebar', 'compact', 'topnav']

/** A drawer on the right where each user arranges the frame: layout, theme, width, sidebar colour. */
export function Customizer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT()
  const ui = useUi()
  const dispatch = useAppDispatch()
  const { mode, toggleTheme } = useTheme()
  if (!open) return null
  const set = (p: Parameters<typeof uiChanged>[0]) => dispatch(uiChanged(p))
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={t('shell.customize')} data-testid="customizer">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-sm animate-slide-in-right flex-col bg-white shadow-2xl dark:bg-ink-900">
        <header className="flex items-start justify-between gap-3 bg-gradient-to-br from-ink-900 to-ink-700 px-5 py-5 text-white">
          <div>
            <h2 className="text-base font-semibold">{t('shell.customize')}</h2>
            <p className="mt-0.5 text-xs text-ink-200">{t('shell.customizeHint')}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-100 hover:bg-white/10" aria-label={t('shell.closeMenu')}>
            <XMarkIcon className="h-5 w-5" />
          </button>
        </header>
        <div className="thin-scroll min-h-0 flex-1 space-y-7 overflow-y-auto p-5">
          <Section title={t('shell.layout')}>
            <div className="grid grid-cols-3 gap-3">
              {LAYOUTS.map((l) => (
                <Choice key={l} active={ui.layout === l} onClick={() => set({ layout: l })} testId={`layout-${l}`}>
                  <LayoutPreview mode={l} />
                  <span className="mt-2 block text-xs font-medium">{t(`shell.layouts.${l}`)}</span>
                  <span className="block text-[10.5px] leading-tight text-slate-400">{t(`shell.layoutHints.${l}`)}</span>
                </Choice>
              ))}
            </div>
          </Section>
          <Section title={t('shell.theme')}>
            <div className="grid grid-cols-2 gap-3">
              {(['light', 'dark'] as const).map((m) => (
                <Choice key={m} active={mode === m} onClick={() => mode !== m && toggleTheme?.()} row>
                  {m === 'light' ? <SunIcon className="h-5 w-5 text-mint-500" /> : <MoonIcon className="h-5 w-5 text-ink-400" />}
                  <span className="text-sm font-medium">{t(`shell.themes.${m}`)}</span>
                </Choice>
              ))}
            </div>
          </Section>
          {ui.layout !== 'topnav' && (
            <Section title={t('shell.sidebarTone')}>
              <div className="grid grid-cols-2 gap-3">
                {(['light', 'navy'] as SidebarTone[]).map((s) => (
                  <Choice key={s} active={ui.sidebar === s} onClick={() => set({ sidebar: s })} row>
                    <span className={`h-5 w-5 rounded-md border ${s === 'navy' ? 'border-ink-700 bg-ink-900' : 'border-slate-300 bg-white'}`} />
                    <span className="text-sm font-medium">{t(`shell.tones.${s}`)}</span>
                  </Choice>
                ))}
              </div>
            </Section>
          )}
          <Section title={t('shell.width')}>
            <div className="grid grid-cols-2 gap-3">
              {(['fluid', 'boxed'] as ContentWidth[]).map((w) => (
                <Choice key={w} active={ui.width === w} onClick={() => set({ width: w })} row>
                  <span className="flex h-5 w-7 items-center justify-center rounded border border-slate-300 dark:border-white/20">
                    <span className={`h-2.5 rounded-sm bg-mint-400 ${w === 'fluid' ? 'w-6' : 'w-3'}`} />
                  </span>
                  <span className="text-sm font-medium">{t(`shell.widths.${w}`)}</span>
                </Choice>
              ))}
            </div>
          </Section>
        </div>
        <footer className="border-t border-slate-100 p-4 dark:border-white/10">
          <button type="button" onClick={() => dispatch(uiReset())} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">
            <ArrowPathIcon className="h-4 w-4" /> {t('shell.reset')}
          </button>
        </footer>
      </aside>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{title}</h3>
      {children}
    </section>
  )
}

function Choice({ active, onClick, children, row, testId }: { active: boolean; onClick: () => void; children: ReactNode; row?: boolean; testId?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      aria-pressed={active}
      className={`relative rounded-xl border p-2.5 text-left transition-all ${row ? 'flex items-center gap-2.5' : ''} ${
        active ? 'border-mint-500 bg-mint-50/60 ring-2 ring-mint-500/20 dark:bg-mint-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20'
      } text-slate-700 dark:text-slate-200`}
    >
      {children}
      {active && (
        <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-mint-500 text-white shadow">
          <CheckIcon className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
    </button>
  )
}
