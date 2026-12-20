import { useSyncExternalStore } from 'react'
import { tr } from './tr'
import { en } from './en'

export type Language = 'tr' | 'en'
const DICTS = { tr, en } as const
const KEY = 'ironnet-client:language'

let language: Language = (localStorage.getItem(KEY) as Language) || (navigator.language.startsWith('tr') ? 'tr' : 'en')
const listeners = new Set<() => void>()

export const currentLanguage = () => language

export function setLanguage(next: Language) {
  language = next
  localStorage.setItem(KEY, next)
  document.documentElement.lang = next
  listeners.forEach((l) => l())
}

type Dict = Record<string, unknown>

/** "users.title" → the text; {{name}} placeholders are filled from `vars`. Missing keys show the key. */
export function translate(key: string, vars?: Record<string, string | number>): string {
  const value = key.split('.').reduce<unknown>((d, k) => (d as Dict | undefined)?.[k], DICTS[language])
  const text = typeof value === 'string' ? value : key
  return vars ? text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(vars[k] ?? '')) : text
}

/** Re-renders the component when the language changes. */
export function useT() {
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => language
  )
  return translate
}
