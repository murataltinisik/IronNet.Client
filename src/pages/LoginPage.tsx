import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Input, Otp } from 'gold-ui-kit'
import { useLoginMutation, useTwoFactorVerifyMutation } from '../api/endpoints/auth'
import { errorText } from '../api/errors'
import { useAppDispatch } from '../app/hooks'
import { signedIn } from '../auth/authSlice'
import { useT } from '../i18n'
import { AuthShell, FieldLabel } from './AuthShell'
import { PasswordField } from '../components/PasswordField'

/** POST /auth/login, then POST /auth/two-factor-verify when the account has two-factor sign-in. */
export function LoginPage() {
  const t = useT()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [login, loginState] = useLoginMutation()
  const [verify, verifyState] = useTwoFactorVerifyMutation()
  const [uniqueValue, setUniqueValue] = useState('')
  const [password, setPassword] = useState('')
  const [twoFactorUser, setTwoFactorUser] = useState<string | null>(null)
  const [code, setCode] = useState('')

  const done = (tokens: { accessToken: string; refreshToken: string }) => {
    dispatch(signedIn(tokens))
    navigate(from, { replace: true })
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (twoFactorUser) {
      const res = await verify({ userId: twoFactorUser, code })
      if ('data' in res && res.data) done(res.data)
      return
    }
    if (!uniqueValue.trim() || !password) return
    const res = await login({ uniqueValue: uniqueValue.trim(), password })
    if (!('data' in res) || !res.data) return
    if (res.data.requiresTwoFactor) setTwoFactorUser(res.data.userId)
    else done(res.data)
  }

  const error = twoFactorUser ? verifyState.error : loginState.error
  return (
    <AuthShell
      title={twoFactorUser ? t('auth.twoFactorTitle') : t('auth.loginTitle')}
      subtitle={twoFactorUser ? t('auth.twoFactorHint') : t('auth.loginHint')}
      footer={
        !twoFactorUser && (
          <>
            <Link to="/forgot-password" className="text-mint-600 hover:underline">
              {t('auth.forgot')}
            </Link>
            {' · '}
            <Link to="/register" className="text-mint-600 hover:underline">
              {t('auth.register')}
            </Link>
          </>
        )
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {twoFactorUser ? (
          <Otp digits={6} onChangeCode={setCode} autoFocus />
        ) : (
          <>
            <FieldLabel label={t('auth.uniqueValue')}>
              <Input value={uniqueValue} onChange={(e) => setUniqueValue(e.target.value)} autoComplete="username" autoFocus />
            </FieldLabel>
            <FieldLabel label={t('auth.password')}>
              <PasswordField value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </FieldLabel>
          </>
        )}
        {error && <Alert color="danger" variant="filled" description={errorText(error, t('auth.loginFailed'))} />}
        <Button type="submit" color="primary" size="lg" className="!w-full justify-center" loading={loginState.isLoading || verifyState.isLoading} disabled={!!twoFactorUser && code.length < 6}>
          {twoFactorUser ? t('auth.verify') : t('auth.login')}
        </Button>
        {twoFactorUser && (
          <button type="button" className="w-full text-sm text-slate-500 hover:underline" onClick={() => setTwoFactorUser(null)}>
            {t('common.back')}
          </button>
        )}
      </form>
    </AuthShell>
  )
}
