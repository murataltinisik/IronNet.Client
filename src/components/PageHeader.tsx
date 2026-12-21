import type { MouseEvent, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb } from 'gold-ui-kit'
import { HomeIcon } from '@heroicons/react/20/solid'
import { useT } from '../i18n'
import { useCurrentPage, useMenu } from './shell/menu'

/**
 * The top of a page: the trail to it (home › the menu group, which opens another page of the group › the page),
 * its title with the page's icon, a description and its main actions.
 */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  const t = useT()
  const navigate = useNavigate()
  const page = useCurrentPage()
  const menu = useMenu()
  const inner = page && page.path !== '/'
  const group = inner ? menu.find((g) => g.group === page.group) : undefined
  const first = group?.items.find((n) => n.path !== page?.path)?.path
  const items = inner
    ? [
        {
          text: (
            <span className="inline-flex items-center gap-1">
              <HomeIcon className="h-3.5 w-3.5" />
              {t('shell.home')}
            </span>
          ),
          link: '/'
        },
        { text: t(`nav.group.${page.group}`), link: first },
        { text: title }
      ]
    : []
  // The kit's breadcrumb renders plain links: in-app ones go through the router instead of reloading the page.
  const follow = (e: MouseEvent) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href')
    if (!href?.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    navigate(href)
  }
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {inner && <Breadcrumb items={items} variant="filled" onClickCapture={follow} className="-ml-1 mb-1 text-xs font-medium" data-testid="breadcrumb" />}
        <h1 className="flex min-w-0 items-center gap-2 text-xl font-bold leading-tight tracking-tight text-ink-950 dark:text-white">
          {inner && <page.icon className="h-5 w-5 shrink-0 text-ink-500 dark:text-ink-400" />}
          <span className="truncate">{title}</span>
        </h1>
        {description && <p className="mt-1 max-w-2xl text-[13px] text-ink-500 dark:text-ink-400">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
