import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Input, Otp, Password, goldToast } from 'gold-ui-kit'
import { useForgotPasswordMutation, useResetPasswordMutation } from '../api/endpoints/auth'
import { errorText } from '../api/errors'
import { useT } from '../i18n'
import { AuthShell, FieldLabel } from './AuthShell'

/** POST /auth/forgot-password (a code by e-mail), then POST /auth/reset-password with that code. */
export function ForgotPasswordPage() {
  const t = useT()
  const navigate = useNavigate()
  const [forgot, forgotState] = useForgotPasswordMutation()
  const [reset, resetState] = useResetPasswordMutation()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!sent) {
      if (!email.trim()) return
      const res = await forgot({ email: email.trim() })
      if ('data' in res) setSent(true)
      return
    }
    const res = await reset({ email: email.trim(), code, newPassword: password, newPasswordConfirm: confirm })
    if ('data' in res) {
      goldToast.success(t('auth.passwordChanged'))
      navigate('/login')
    }
  }

  const error = sent ? resetState.error : forgotState.error
  return (
    <AuthShell
      title={t('auth.forgotTitle')}
      subtitle={sent ? t('auth.codeSent', { email }) : t('auth.forgotHint')}
      footer={
        <Link to="/login" className="text-mint-600 hover:underline">
          {t('auth.backToLogin')}
        </Link>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <FieldLabel label={t('fields.email')}>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={sent} autoComplete="email" />
        </FieldLabel>
        {sent && (
          <>
            <FieldLabel label={t('auth.code')}>
              <Otp digits={6} onChangeCode={setCode} />
            </FieldLabel>
            <FieldLabel label={t('auth.newPassword')}>
              <Password value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </FieldLabel>
            <FieldLabel label={t('auth.newPasswordConfirm')}>
              <Password value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </FieldLabel>
          </>
        )}
        {error && <Alert color="danger" variant="filled" description={errorText(error, t('common.failed'))} />}
        <Button type="submit" color="primary" size="lg" className="!w-full justify-center" loading={forgotState.isLoading || resetState.isLoading} disabled={sent && (code.length < 6 || !password || password !== confirm)}>
          {sent ? t('auth.resetPassword') : t('auth.sendCode')}
        </Button>
      </form>
    </AuthShell>
  )
}
