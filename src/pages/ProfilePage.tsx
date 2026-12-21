import { useState } from 'react'
import { Button, Input, Otp } from 'gold-ui-kit'
import { ArrowDownTrayIcon, AtSymbolIcon, CheckBadgeIcon, EnvelopeIcon, KeyIcon } from '@heroicons/react/24/outline'
import { Avatar } from '../components/shell/UserMenu'
import { useConfirmEmailChangeMutation, useExportMyPersonalDataMutation, useSendEmailChangeMutation, useSendEmailVerificationMutation, useVerifyEmailMutation } from '../api/endpoints/users'
import { Panel } from '../components/Panel'
import { PageHeader } from '../components/PageHeader'
import { useSession } from '../app/hooks'
import { run } from '../lib/run'
import { useT } from '../i18n'

/** UsersController "me" routes: verify the e-mail address, change it (both with an e-mailed code), export own personal data. */
export function ProfilePage() {
  const t = useT()
  const session = useSession()
  const [sendVerification, sendVerificationState] = useSendEmailVerificationMutation()
  const [verify, verifyState] = useVerifyEmailMutation()
  const [sendChange, sendChangeState] = useSendEmailChangeMutation()
  const [confirmChange, confirmChangeState] = useConfirmEmailChangeMutation()
  const [exportMine, exportState] = useExportMyPersonalDataMutation()
  const [verifySent, setVerifySent] = useState(false)
  const [verifyCode, setVerifyCode] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [changeSent, setChangeSent] = useState(false)
  const [changeCode, setChangeCode] = useState('')

  return (
    <>
      <PageHeader title={t('nav.profile')} description={t('pages.profile')} />
      <section className="surface mb-6 overflow-hidden">
        <div className="relative h-28 bg-gradient-to-r from-ink-950 via-ink-800 to-ink-600">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-mint-400/25 blur-3xl" />
        </div>
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <div className="relative z-10 -mt-12">
            <Avatar size="xl" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold text-ink-950 dark:text-white">
              {session?.firstName} {session?.lastName}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <AtSymbolIcon className="h-4 w-4" />
                {session?.username}
              </span>
              <span className="flex items-center gap-1.5">
                <EnvelopeIcon className="h-4 w-4" />
                {session?.email}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {session?.roles.map((r) => (
              <span key={r} lang="en" className="rounded-full bg-ink-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-mint-400">
                {r.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t('profile.permissions')} description={t('common.total', { count: session?.permissions.length ?? 0 })} icon={<KeyIcon className="h-5 w-5" />}>
          <div className="flex flex-wrap gap-1.5">
            {session?.permissions.map((p) => {
              const [area, action] = p.split('.')
              return (
                <span key={p} className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 text-xs dark:border-white/10">
                  <span className="bg-slate-50 px-2 py-1 font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300">{area}</span>
                  {action && <span className="px-2 py-1 font-semibold text-ink-800 dark:text-ink-100">{action}</span>}
                </span>
              )
            })}
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel
            title={t('profile.verifyEmail')}
            icon={<CheckBadgeIcon className="h-5 w-5" />}
            footer={
              verifySent ? (
                <Button color="primary" loading={verifyState.isLoading} disabled={verifyCode.length < 6} onClick={async () => (await run(verify({ code: verifyCode }).unwrap(), t('profile.verified'), t('common.failed'))) && setVerifySent(false)}>
                  {t('auth.verify')}
                </Button>
              ) : (
                <Button color="primary" loading={sendVerificationState.isLoading} onClick={async () => setVerifySent(!!(await run(sendVerification().unwrap(), t('profile.codeSent'), t('common.failed'))))}>
                  {t('auth.sendCode')}
                </Button>
              )
            }
          >
            <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{t('profile.verifyHint')}</p>
            {verifySent && <Otp digits={6} onChangeCode={setVerifyCode} />}
          </Panel>
          <Panel
            title={t('profile.changeEmail')}
            icon={<EnvelopeIcon className="h-5 w-5" />}
            footer={
              changeSent ? (
                <Button
                  color="primary"
                  loading={confirmChangeState.isLoading}
                  disabled={changeCode.length < 6}
                  onClick={async () => {
                    if (await run(confirmChange({ newEmail: newEmail.trim(), code: changeCode }).unwrap(), t('profile.emailChanged'), t('common.failed'))) {
                      setChangeSent(false)
                      setNewEmail('')
                    }
                  }}
                >
                  {t('profile.confirmChange')}
                </Button>
              ) : (
                <Button color="primary" loading={sendChangeState.isLoading} disabled={!newEmail.trim()} onClick={async () => setChangeSent(!!(await run(sendChange({ newEmail: newEmail.trim() }).unwrap(), t('profile.codeSentTo', { email: newEmail }), t('common.failed'))))}>
                  {t('auth.sendCode')}
                </Button>
              )
            }
          >
            <div className="space-y-3">
              <Input type="email" value={newEmail} disabled={changeSent} placeholder={t('profile.newEmail')} onChange={(e) => setNewEmail(e.target.value)} />
              {changeSent && <Otp digits={6} onChangeCode={setChangeCode} />}
            </div>
          </Panel>
          <Panel
            title={t('profile.personalData')}
            icon={<ArrowDownTrayIcon className="h-5 w-5" />}
            footer={
              <Button color="primary" loading={exportState.isLoading} onClick={() => void run(exportMine().unwrap(), t('users.exported'), t('common.failed'))}>
                {t('profile.downloadData')}
              </Button>
            }
          >
            <p className="text-sm text-slate-500 dark:text-slate-400">{t('profile.personalDataHint')}</p>
          </Panel>
        </div>
      </div>
    </>
  )
}
