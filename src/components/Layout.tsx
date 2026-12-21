import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from 'gold-ui-kit'
import { ArrowDownTrayIcon, ArrowsPointingInIcon, ArrowsPointingOutIcon, Bars3BottomLeftIcon, Bars3Icon, MagnifyingGlassIcon, MoonIcon, SunIcon, SwatchIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useAppDispatch, useUi } from '../app/hooks'
import { uiChanged } from '../app/uiSlice'
import { signedOut } from '../auth/authSlice'
import { useLogoutMutation } from '../api/endpoints/auth'
import { api } from '../api/api'
import { currentLanguage, setLanguage, useT } from '../i18n'
import { useFullscreen } from '../lib/fullscreen'
import { installApp, useCanInstall } from '../lib/pwa'
import { Brand } from './shell/Brand'
import { CommandPalette } from './shell/CommandPalette'
import { Customizer } from './shell/Customizer'
import { Sidebar } from './shell/Sidebar'
import { TopNav } from './shell/TopNav'
import { UserMenu } from './shell/UserMenu'

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/**
 * The signed-in frame: a dark bar across the top (brand, search, user), the menu in the layout the user
 * picked (sidebar, compact rail or top menu) and the page as a light sheet beside it. Below the `lg`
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
  const fullscreen = useFullscreen()
  const canInstall = useCanInstall()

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
    // The frame is near-black: a full-width bar on top and, with the dark menu, the menu too, so the page sits in
    // it as one light sheet with a rounded corner. With the light menu the menu and the page share the grey canvas.
    <div className="flex h-screen flex-col bg-[#1a1a1a] dark:bg-[#0c0c0c]">
      <header className="relative z-30 flex h-14 shrink-0 items-center gap-2 px-3 text-white sm:px-4" data-testid="app-header">
        <button type="button" className="bar-btn lg:hidden" onClick={() => setDrawer(true)} aria-label={t('shell.openMenu')}>
          <Bars3Icon className="h-5 w-5" />
        </button>
        <div className={`flex shrink-0 items-center ${side ? (compact ? 'lg:w-[52px]' : 'lg:w-[236px]') : 'pr-4'}`}>
          <Brand tone="dark" compact={side && compact} />
        </div>
        {side && (
          <button
            type="button"
            className="bar-btn hidden lg:grid"
            onClick={() => dispatch(uiChanged({ layout: compact ? 'sidebar' : 'compact' }))}
            aria-label={t(compact ? 'shell.expand' : 'shell.collapse')}
            title={t(compact ? 'shell.expand' : 'shell.collapse')}
            data-testid="sidebar-toggle"
          >
            <Bars3BottomLeftIcon className="h-[18px] w-[18px]" />
          </button>
        )}
        <div className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="hidden h-9 w-full max-w-xl items-center gap-2.5 rounded-lg bg-white/[0.08] px-3 text-[13px] text-white/55 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/[0.12] hover:text-white/80 md:flex"
            data-testid="search-button"
          >
            <MagnifyingGlassIcon className="h-4 w-4" />
            <span className="flex-1 text-left">{t('shell.search')}</span>
            <span className="kbd">{isMac ? '⌘' : 'Ctrl'} K</span>
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className="bar-btn md:hidden" onClick={() => setPalette(true)} aria-label={t('shell.search')}>
            <MagnifyingGlassIcon className="h-5 w-5" />
          </button>
          <button type="button" className="bar-btn w-auto px-2.5 text-xs font-semibold tracking-wide" onClick={() => setLanguage(currentLanguage() === 'tr' ? 'en' : 'tr')} title={t('common.language')}>
            {currentLanguage().toUpperCase()}
          </button>
          <button type="button" className="bar-btn" onClick={toggleTheme} title={t('common.theme')} aria-label={t('common.theme')}>
            {mode === 'dark' ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
          </button>
          {canInstall && (
            <button type="button" className="bar-btn hidden w-auto gap-1.5 px-2.5 text-xs font-medium sm:flex sm:items-center" onClick={() => void installApp()} title={t('shell.install')} data-testid="install-button">
              <ArrowDownTrayIcon className="h-4 w-4" />
              <span className="hidden lg:inline">{t('shell.install')}</span>
            </button>
          )}
          {fullscreen.supported && (
            <button type="button" className="bar-btn hidden sm:grid" onClick={fullscreen.toggle} title={t(fullscreen.on ? 'shell.exitFullscreen' : 'shell.fullscreen')} aria-label={t(fullscreen.on ? 'shell.exitFullscreen' : 'shell.fullscreen')} data-testid="fullscreen-button">
              {fullscreen.on ? <ArrowsPointingInIcon className="h-[18px] w-[18px]" /> : <ArrowsPointingOutIcon className="h-[18px] w-[18px]" />}
            </button>
          )}
          <button type="button" className="bar-btn hidden sm:grid" onClick={openCustomizer} title={t('shell.customize')} aria-label={t('shell.customize')} data-testid="customize-button">
            <SwatchIcon className="h-[18px] w-[18px]" />
          </button>
          <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
          <UserMenu onCustomize={openCustomizer} onSignOut={() => void signOut()} />
        </div>
      </header>

      <div className={`flex min-h-0 flex-1 ${side && !navy ? 'lg:overflow-hidden lg:rounded-tl-xl' : ''}`}>
        {side && (
          <aside
            className={`hidden shrink-0 flex-col transition-[width] duration-200 lg:flex ${compact ? 'w-[68px]' : 'w-[240px]'} ${
              navy ? 'bg-[#1a1a1a] text-white dark:bg-[#0c0c0c]' : 'bg-[#ebebeb] dark:bg-[#181818]'
            }`}
            data-testid="app-sidebar"
          >
            <Sidebar compact={compact} tone={ui.sidebar} />
          </aside>
        )}

        {/* The page: a light sheet with its own scroll; its top-left corner rounds into the dark frame. */}
        <div className={`flex min-w-0 flex-1 flex-col bg-[#f1f1f1] dark:bg-[#141414] ${side && navy ? 'lg:rounded-tl-xl' : ''} overflow-hidden`}>
          {ui.layout === 'topnav' && <TopNav />}
          <main className="thin-scroll min-w-0 flex-1 overflow-y-auto" data-testid="app-main">
            <div className={`px-3 pb-10 pt-5 sm:px-6 ${ui.width === 'boxed' ? 'mx-auto max-w-6xl' : ''}`}>
              <div key={pathname} className="animate-rise">
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/50 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-slide-in flex-col shadow-2xl ${navy ? 'bg-[#1a1a1a]' : 'bg-[#ebebeb] dark:bg-[#181818]'}`}>
            <div className="flex h-14 shrink-0 items-center justify-between bg-[#1a1a1a] px-4">
              <Brand tone="dark" />
              <button type="button" className="bar-btn" onClick={() => setDrawer(false)} aria-label={t('shell.closeMenu')}>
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
