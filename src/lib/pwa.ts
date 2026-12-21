import { useSyncExternalStore } from 'react'

/** The browser's install prompt (Chrome, Edge): not in the DOM typings. */
interface InstallPrompt extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPrompt | null = null
const listeners = new Set<() => void>()
const changed = () => listeners.forEach((l) => l())

/**
 * Registers the service worker (production builds only: in development it would cache Vite's modules) and keeps
 * the install prompt the browser offers, so the header can show an "Install app" button of its own.
 */
export function setupPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
    changed()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    changed()
  })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => undefined))
  }
}

export async function installApp() {
  if (!deferred) return
  const prompt = deferred
  await prompt.prompt()
  await prompt.userChoice.catch(() => undefined)
  // A prompt can be shown once; the browser fires a new beforeinstallprompt if the user may try again.
  deferred = null
  changed()
}

/** Whether the browser lets the app be installed now (not installed yet, not opened as the installed app). */
export function useCanInstall() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => !!deferred
  )
}
