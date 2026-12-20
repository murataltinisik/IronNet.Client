import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './store'
import { allowed } from '../auth/jwt'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()

export const useSession = () => useAppSelector((s) => s.auth.session)
export const useUi = () => useAppSelector((s) => s.ui)

/** Whether the signed-in user may call a route that needs these roles / this permission. */
export function useCan(need?: { roles?: string[]; permission?: string }): boolean {
  return allowed(useSession(), need)
}
