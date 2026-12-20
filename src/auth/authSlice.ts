import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { decodeToken, type Session } from './jwt'

const STORAGE_KEY = 'ironnet-client:auth'

export interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  session: Session | null
}

function load(): AuthState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { accessToken: string; refreshToken: string } | null
    if (saved?.accessToken) return { ...saved, session: decodeToken(saved.accessToken) }
  } catch {
    /* corrupt entry: signed out */
  }
  return { accessToken: null, refreshToken: null, session: null }
}

function save(state: AuthState) {
  if (state.accessToken) localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken: state.accessToken, refreshToken: state.refreshToken }))
  else localStorage.removeItem(STORAGE_KEY)
}

const authSlice = createSlice({
  name: 'auth',
  initialState: load,
  reducers: {
    signedIn(state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      state.session = decodeToken(action.payload.accessToken)
      save(state)
    },
    signedOut(state) {
      state.accessToken = null
      state.refreshToken = null
      state.session = null
      save(state)
    }
  }
})

export const { signedIn, signedOut } = authSlice.actions
export default authSlice.reducer
