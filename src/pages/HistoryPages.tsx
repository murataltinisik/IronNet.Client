import { useState } from 'react'
import { Badge, Button, Select } from 'gold-ui-kit'
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'
import { useGetLoginHistoriesQuery, useGetSessionsQuery, useGetVerificationCodesQuery, useRemoteLogoutMutation } from '../api/endpoints/system'
import { LoginStatusType, VerificationCodeType, type LoginHistoryItem, type SessionItem, type VerificationCodeItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { ConfirmModal } from '../components/ConfirmModal'
import { PageHeader } from '../components/PageHeader'
import { UserPicker } from '../components/UserPicker'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

const device = (r: { browser: string | null; operatingSystem: string | null; deviceType: string | null }) => [r.browser, r.operatingSystem, r.deviceType].filter(Boolean).join(' · ') || '—'

/** LoginHistoriesController: sign-in attempts, filtered by user and result. */
export function LoginHistoryPage() {
  const t = useT()
  const [userId, setUserId] = useState('')
  const [status, setStatus] = useState('')
  const paging = usePaging(20, { search: ['identifier', 'ipAddress', 'browser', 'operatingSystem'] })
  const list = useGetLoginHistoriesQuery({ ...paging.args, userId: userId || undefined, status: status === '' ? undefined : (Number(status) as LoginStatusType) })
  const statuses = Object.entries(LoginStatusType).filter(([, v]) => typeof v === 'number') as [string, number][]
  return (
    <>
      <PageHeader title={t('nav.loginHistory')} description={t('pages.loginHistory')} />
      <DataTable<LoginHistoryItem>
        toolbar={
          <>
            <div className="w-full sm:w-64">
              <UserPicker allowEmpty value={userId} onChange={(id) => (setUserId(id), paging.setPage(1))} />
            </div>
            <div className="w-full sm:w-48">
              <Select options={[{ value: '', label: t('loginHistory.allResults') }, ...statuses.map(([label, value]) => ({ value: String(value), label }))]} value={status} searchable onChange={(e) => (setStatus(String(e.target.value)), paging.setPage(1))} />
            </div>
          </>
        }
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'createdAt', sort: 'createdAt', title: t('fields.date'), render: (r) => formatDate(r.createdAt) },
          { key: 'identifier', sort: 'identifier', title: t('loginHistory.identifier') },
          { key: 'status', sort: 'status', title: t('fields.status'), render: (r) => <Badge size="sm" variant="soft" color={r.status === LoginStatusType.Success ? 'success' : 'danger'}>{LoginStatusType[r.status]}</Badge> },
          { key: 'ipAddress', sort: 'ipAddress', title: t('fields.ip') },
          { key: 'device', title: t('fields.device'), render: device }
        ]}
      />
    </>
  )
}

/** UserSessionsController: active sessions; a remote logout ends one at once. */
export function SessionsPage() {
  const t = useT()
  const paging = usePaging(50)
  const list = useGetSessionsQuery(paging.args)
  const [logout, logoutState] = useRemoteLogoutMutation()
  const [ending, setEnding] = useState<SessionItem | null>(null)
  const canLogout = useCan({ roles: ROLES.SAUM, permission: 'Sessions.RemoteLogout' })
  return (
    <>
      <PageHeader title={t('nav.sessions')} description={t('pages.sessions')} />
      <DataTable<SessionItem>
        uniqueKey="loginHistoryId"
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        columns={[
          { key: 'user', title: t('fields.user'), render: (s) => <span className="font-medium">{s.name} {s.surname} <span className="text-slate-400">@{s.username}</span></span> },
          { key: 'loginAt', title: t('sessions.since'), render: (s) => formatDate(s.loginAt) },
          { key: 'ipAddress', title: t('fields.ip') },
          { key: 'device', title: t('fields.device'), render: device },
          {
            key: 'actions',
            title: '',
            align: 'end',
            render: (s) =>
              canLogout && (
                <Button size="xs" variant="outline" color="danger" onClick={() => setEnding(s)}>
                  <ArrowRightOnRectangleIcon className="h-4 w-4" /> {t('sessions.end')}
                </Button>
              )
          }
        ]}
      />
      {(list.data?.length ?? 0) >= paging.size && (
        <div className="mt-3 flex justify-end gap-2">
          <Button size="sm" variant="outline" color="default" disabled={paging.page <= 1} onClick={() => paging.setPage(paging.page - 1)}>
            {t('common.prev')}
          </Button>
          <Button size="sm" variant="outline" color="default" onClick={() => paging.setPage(paging.page + 1)}>
            {t('common.next')}
          </Button>
        </div>
      )}
      <ConfirmModal
        open={!!ending}
        title={t('sessions.end')}
        message={t('sessions.endMessage', { name: ending ? `${ending.name} ${ending.surname}` : '' })}
        busy={logoutState.isLoading}
        onClose={() => setEnding(null)}
        onConfirm={async () => {
          const s = ending!
          setEnding(null)
          await run(logout(s.loginHistoryId).unwrap(), t('sessions.ended'), t('common.failed'))
        }}
      />
    </>
  )
}

/** VerificationCodesController: all codes or one user's (GET by-user/{id}/page…). */
export function VerificationCodesPage() {
  const t = useT()
  const [userId, setUserId] = useState('')
  const paging = usePaging(20, { search: ['userName'] })
  const list = useGetVerificationCodesQuery({ ...paging.args, userId: userId || undefined })
  return (
    <>
      <PageHeader title={t('nav.verificationCodes')} description={t('pages.verificationCodes')} />
      <DataTable<VerificationCodeItem>
        toolbar={
          <div className="w-full sm:w-72">
            <UserPicker allowEmpty value={userId} onChange={(id) => (setUserId(id), paging.setPage(1))} />
          </div>
        }
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'type', sort: 'type', title: t('verificationCodes.type'), render: (r) => VerificationCodeType[r.type] ?? r.type },
          { key: 'user', sort: 'userName', title: t('fields.user'), render: (r) => [r.userName, r.userSurname].filter(Boolean).join(' ') || '—' },
          { key: 'isUsed', sort: 'isUsed', title: t('fields.status'), render: (r) => <Badge size="sm" variant="soft" color={r.isUsed ? 'default' : new Date(r.expiration) < new Date() ? 'warning' : 'success'}>{r.isUsed ? t('verificationCodes.used') : new Date(r.expiration) < new Date() ? t('verificationCodes.expired') : t('verificationCodes.valid')}</Badge> },
          { key: 'expiration', sort: 'expiration', title: t('fields.expiresAt'), render: (r) => formatDate(r.expiration) }
        ]}
      />
    </>
  )
}
