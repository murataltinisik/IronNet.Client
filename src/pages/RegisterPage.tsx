import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Input } from 'gold-ui-kit'
import { useRegisterMutation } from '../api/endpoints/auth'
import { errorText } from '../api/errors'
import { useAppDispatch } from '../app/hooks'
import { signedIn } from '../auth/authSlice'
import { useT } from '../i18n'
import { AuthShell, FieldLabel } from './AuthShell'
import { PasswordField } from '../components/PasswordField'

/** POST /auth/register: the new account is signed in right away (the API returns tokens). */
export function RegisterPage() {
  const t = useT()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [register, state] = useRegisterMutation()
  const [form, setForm] = useState({ name: '', surname: '', username: '', email: '', password: '' })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (Object.values(form).some((v) => !v.trim())) return
    const res = await register(form)
    if ('data' in res && res.data) {
      dispatch(signedIn(res.data))
      navigate('/', { replace: true })
    }
  }
  return (
    <AuthShell
      title={t('auth.registerTitle')}
      footer={
        <Link to="/login" className="text-mint-600 hover:underline">
          {t('auth.haveAccount')}
        </Link>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FieldLabel label={t('fields.firstName')}>
            <Input value={form.name} onChange={set('name')} autoComplete="given-name" />
          </FieldLabel>
          <FieldLabel label={t('fields.lastName')}>
            <Input value={form.surname} onChange={set('surname')} autoComplete="family-name" />
          </FieldLabel>
        </div>
        <FieldLabel label={t('fields.username')}>
          <Input value={form.username} onChange={set('username')} autoComplete="username" />
        </FieldLabel>
        <FieldLabel label={t('fields.email')}>
          <Input type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </FieldLabel>
        <FieldLabel label={t('auth.password')}>
          <PasswordField value={form.password} onChange={set('password')} autoComplete="new-password" />
        </FieldLabel>
        {state.error && <Alert color="danger" variant="filled" description={errorText(state.error, t('auth.registerFailed'))} />}
        <Button type="submit" color="primary" size="lg" className="!w-full justify-center" loading={state.isLoading}>
          {t('auth.register')}
        </Button>
      </form>
    </AuthShell>
  )
}
