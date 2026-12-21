import { useEffect, useState } from 'react'

/** Whether the page fills the screen, following the browser's own changes too (Esc, F11 leaves through the API). */
export function useFullscreen() {
  const [on, setOn] = useState(() => !!document.fullscreenElement)
  useEffect(() => {
    const sync = () => setOn(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  // Some browsers (iPhone Safari) have no Fullscreen API: the button is not shown there.
  const supported = !!document.documentElement.requestFullscreen
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void document.documentElement.requestFullscreen().catch(() => undefined)
  }
  return { on, supported, toggle }
}
