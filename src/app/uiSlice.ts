import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

/**
 * How the frame is laid out; each user picks it in the customizer and it stays in this browser.
 * - sidebar: full menu on the left
 * - compact: icon rail on the left (labels in tooltips)
 * - topnav: menu groups as drop-downs under the header
 */
export type LayoutMode = 'sidebar' | 'compact' | 'topnav'
export type ContentWidth = 'fluid' | 'boxed'
/** `navy` is the dark rail (the name stays for the choices saved in browsers). */
export type SidebarTone = 'light' | 'navy'

export interface UiState {
  layout: LayoutMode
  width: ContentWidth
  sidebar: SidebarTone
}

const KEY = 'ironnet-client:ui'
const DEFAULTS: UiState = { layout: 'sidebar', width: 'fluid', sidebar: 'navy' }

function load(): UiState {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<UiState>) }
  } catch {
    return DEFAULTS
  }
}

const slice = createSlice({
  name: 'ui',
  initialState: load,
  reducers: {
    uiChanged(state, action: PayloadAction<Partial<UiState>>) {
      Object.assign(state, action.payload)
      localStorage.setItem(KEY, JSON.stringify(state))
    },
    uiReset() {
      localStorage.removeItem(KEY)
      return DEFAULTS
    }
  }
})

export const { uiChanged, uiReset } = slice.actions
export default slice.reducer
