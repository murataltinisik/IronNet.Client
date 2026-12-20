import { api } from '../api'
import type { LoginRequest, LoginResponse, MessageResponse, RegisterRequest, RegisterResponse, ResetPasswordRequest, TokenPair, TwoFactorVerifyRequest } from '../types'

// AuthController: sign-in, two-factor, registration, token refresh, logout, password reset.
export const authApi = api.injectEndpoints({
  endpoints: (b) => ({
    login: b.mutation<LoginResponse, LoginRequest>({ query: (body) => ({ url: '/auth/login', method: 'POST', body }) }),
    twoFactorVerify: b.mutation<TokenPair, TwoFactorVerifyRequest>({ query: (body) => ({ url: '/auth/two-factor-verify', method: 'POST', body }) }),
    register: b.mutation<RegisterResponse, RegisterRequest>({ query: (body) => ({ url: '/auth/register', method: 'POST', body }) }),
    refreshToken: b.mutation<TokenPair, { refreshToken: string }>({ query: (body) => ({ url: '/auth/refresh-token', method: 'POST', body }) }),
    logout: b.mutation<{ message?: string }, void>({ query: () => ({ url: '/auth/logout', method: 'POST' }) }),
    forgotPassword: b.mutation<MessageResponse, { email: string }>({ query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }) }),
    resetPassword: b.mutation<MessageResponse, ResetPasswordRequest>({ query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }) })
  })
})

export const { useLoginMutation, useTwoFactorVerifyMutation, useRegisterMutation, useLogoutMutation, useForgotPasswordMutation, useResetPasswordMutation } = authApi
