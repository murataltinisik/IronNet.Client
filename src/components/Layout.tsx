import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from 'gold-ui-kit'
import { Bars3BottomLeftIcon, Bars3Icon, MagnifyingGlassIcon, MoonIcon, SunIcon, SwatchIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useAppDispatch, useUi } from '../app/hooks'
import { uiChanged } from '../app/uiSlice'
import { signedOut } from '../auth/authSlice'
import { useLogoutMutation } from '../api/endpoints/auth'
import { api } from '../api/api'
import { currentLanguage, setLanguage, useT } from '../i18n'
import { Brand } from './shell/Brand'
import { CommandPalette } from './shell/CommandPalette'
import { Customizer } from './shell/Customizer'
import { Sidebar } from './shell/Sidebar'
import { TopNav } from './shell/TopNav'
import { UserMenu } from './shell/UserMenu'

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/**
 * The signed-in frame: the menu in the layout the user picked (sidebar, compact rail or top menu) as a
 * rounded rail floating beside the page, and the page on the canvas under a light header. Below the `lg`
 * breakpoint the menu is a drawer.
 */
export function Layout() {
  const t = useT()
  const ui = useUi()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { mode, toggleTheme } = useTheme()
  const [logout] = useLogoutMutation()
  const [drawer, setDrawer] = useState(false)
  const [palette, setPalette] = useState(false)
  const [customizer, setCustomizer] = useState(false)

  const signOut = useCallback(async () => {
    // The server ends the session; the local tokens go away even if that call fails.
    await logout().catch(() => undefined)
    dispatch(signedOut())
    dispatch(api.util.resetApiState())
    navigate('/login')
  }, [logout, dispatch, navigate])
  const openCustomizer = useCallback(() => setCustomizer(true), [])
  const closePalette = useCallback(() => setPalette(false), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => setDrawer(false), [pathname])

  const side = ui.layout !== 'topnav'
  const compact = ui.layout === 'compact'
  const navy = ui.sidebar === 'navy'

  return (
    <div className={`flex h-screen ${side ? 'lg:gap-3 lg:p-3' : ''}`}>
      {side && (
        // The menu floats beside the page as a rounded rail: dark by default, white on request.
        <aside
          className={`hidden shrink-0 flex-col overflow-hidden rounded-[28px] transition-[width] duration-200 lg:flex ${compact ? 'w-[84px]' : 'w-[260px]'} ${
            navy ? 'bg-ink-950 text-white shadow-lift' : 'bg-white shadow-card ring-1 ring-ink-950/[0.05] dark:bg-white/[0.04] dark:ring-white/[0.07]'
          }`}
          data-testid="app-sidebar"
        >
          <div className={`flex h-[76px] shrink-0 items-center ${compact ? 'justify-center' : 'justify-between pl-5 pr-3'}`}>
            <Brand compact={compact} tone={navy ? 'dark' : 'light'} />
            {!compact && (
              <button
                type="button"
                className={`grid h-8 w-8 place-items-center rounded-full ${navy ? 'text-ink-300 hover:bg-white/10 hover:text-white' : 'text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-white/10 dark:hover:text-white'}`}
                onClick={() => dispatch(uiChanged({ layout: 'compact' }))}
                aria-label={t('shell.collapse')}
                title={t('shell.collapse')}
                data-testid="sidebar-toggle"
              >
                <Bars3BottomLeftIcon className="h-[18px] w-[18px]" />
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1">
            <Sidebar compact={compact} tone={ui.sidebar} onExpand={compact ? () => dispatch(uiChanged({ layout: 'sidebar' })) : undefined} />
          </div>
        </aside>
      )}

      {/* The page lies on the canvas itself: a light header, then the cards. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`relative z-30 flex h-[72px] shrink-0 items-center gap-2 px-3 sm:px-5 ${side ? 'lg:px-4' : 'lg:px-6'}`} data-testid="app-header">
          <button type="button" className="icon-btn lg:hidden" onClick={() => setDrawer(true)} aria-label={t('shell.openMenu')}>
            <Bars3Icon className="h-5 w-5" />
          </button>
          <div className={side ? 'lg:hidden' : 'pr-4'}>
            <Brand tone="light" compact={side} />
          </div>
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="group ml-1 hidden h-11 w-full max-w-md items-center gap-3 rounded-full bg-white px-4 text-sm text-ink-400 shadow-sm ring-1 ring-ink-950/[0.05] transition-all hover:text-ink-600 hover:ring-ink-950/10 md:flex dark:bg-white/[0.05] dark:ring-white/10 dark:hover:ring-white/20"
            data-testid="search-button"
          >
            <MagnifyingGlassIcon className="h-[18px] w-[18px]" />
            <span className="flex-1 text-left">{t('shell.search')}</span>
            <span className="kbd">{isMac ? '⌘' : 'Ctrl'} K</span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" className="icon-btn md:hidden" onClick={() => setPalette(true)} aria-label={t('shell.search')}>
              <MagnifyingGlassIcon className="h-5 w-5" />
            </button>
            <button type="button" className="icon-btn w-auto px-3.5 text-xs font-semibold tracking-wide" onClick={() => setLanguage(currentLanguage() === 'tr' ? 'en' : 'tr')} title={t('common.language')}>
              {currentLanguage().toUpperCase()}
            </button>
            <button type="button" className="icon-btn" onClick={toggleTheme} title={t('common.theme')} aria-label={t('common.theme')}>
              {mode === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
            <button type="button" className="icon-btn hidden sm:grid" onClick={openCustomizer} title={t('shell.customize')} aria-label={t('shell.customize')} data-testid="customize-button">
              <SwatchIcon className="h-5 w-5" />
            </button>
            <UserMenu onCustomize={openCustomizer} onSignOut={() => void signOut()} />
          </div>
        </header>

        {ui.layout === 'topnav' && <TopNav />}

        <main className="thin-scroll min-w-0 flex-1 overflow-y-auto" data-testid="app-main">
          <div className={`px-3 pb-8 pt-3 sm:px-5 ${side ? 'lg:px-4' : 'lg:px-6'} xl:pb-10 ${ui.width === 'boxed' ? 'mx-auto max-w-7xl' : ''}`}>
            <div key={pathname} className="animate-rise">
              <Outlet />
            </div>
          </div>
        </main>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/50 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-slide-in flex-col shadow-2xl ${navy ? 'bg-ink-950' : 'bg-white dark:bg-[#0a0c10]'}`}>
            <div className={`flex h-16 shrink-0 items-center justify-between px-4 ${navy ? 'bg-ink-950' : 'bg-white dark:bg-[#0a0c10]'}`}>
              <Brand tone={navy ? 'dark' : 'light'} />
              <button type="button" className="icon-btn" onClick={() => setDrawer(false)} aria-label={t('shell.closeMenu')}>
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Sidebar compact={false} tone={ui.sidebar} onNavigate={() => setDrawer(false)} />
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={palette} onClose={closePalette} onCustomize={openCustomizer} onSignOut={() => void signOut()} />
      <Customizer open={customizer} onClose={() => setCustomizer(false)} />
    </div>
  )
}
