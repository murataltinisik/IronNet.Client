import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/20/solid'
import { useT } from '../i18n'
import { useCurrentPage } from './shell/menu'

/** The top of a page: where it sits in the menu, its title and description, and its main actions. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  const t = useT()
  const page = useCurrentPage()
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        {page && page.path !== '/' && (
          <span className="relative hidden h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-ink-950 text-mint-400 shadow-lg shadow-ink-950/20 ring-1 ring-inset ring-white/10 sm:grid">
            <span className="mesh absolute inset-0 opacity-80" />
            <page.icon className="relative h-6 w-6" />
          </span>
        )}
        <div className="min-w-0">
          {page && page.path !== '/' && (
            <nav className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-400" aria-label="breadcrumb">
              <Link to="/" className="flex items-center gap-1 hover:text-ink-700 dark:hover:text-white">
                <HomeIcon className="h-3.5 w-3.5" />
                {t('shell.home')}
              </Link>
              <ChevronRightIcon className="h-3.5 w-3.5" />
              <span>{t(`nav.group.${page.group}`)}</span>
            </nav>
          )}
          <h1 className="truncate text-[26px] font-bold leading-tight tracking-tight text-ink-950 dark:text-white">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
