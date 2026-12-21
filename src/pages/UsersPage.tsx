import { useState } from 'react'
import { Badge, Button } from 'gold-ui-kit'
import { ArrowDownTrayIcon, KeyIcon, NoSymbolIcon, PencilSquareIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useEraseUserPersonalDataMutation,
  useExportUserPersonalDataMutation,
  useGetUsersQuery,
  useRestoreUserMutation,
  useUpdateUserMutation,
  useUpdateUserPasswordMutation
} from '../api/endpoints/users'
import type { UserItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { FormModal } from '../components/FormModal'
import { ConfirmModal } from '../components/ConfirmModal'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

/** UsersController: list, create, update, delete (+ restore from the toast), administrator password reset. */
export function UsersPage() {
  const t = useT()
  const paging = usePaging(20, { search: ['firstName', 'lastName', 'username', 'email'] })
  const list = useGetUsersQuery(paging.args)
  const [create, createState] = useCreateUserMutation()
  const [update, updateState] = useUpdateUserMutation()
  const [remove, removeState] = useDeleteUserMutation()
  const [restore] = useRestoreUserMutation()
  const [setPassword, passwordState] = useUpdateUserPasswordMutation()
  const [exportData] = useExportUserPersonalDataMutation()
  const [erase, eraseState] = useEraseUserPersonalDataMutation()
  const [mode, setMode] = useState<{ kind: 'new' } | { kind: 'edit' | 'password' | 'delete' | 'erase'; user: UserItem } | null>(null)
  const canCreate = useCan({ roles: ROLES.SASM, permission: 'Users.Create' })
  const canUpdate = useCan({ roles: ROLES.SASM, permission: 'Users.Update' })
  const canPassword = useCan({ roles: ROLES.SA, permission: 'Users.UpdatePassword' })
  const canDelete = useCan({ roles: ROLES.SA, permission: 'Users.Delete' })
  const canExport = useCan({ roles: ROLES.SA, permission: 'Users.ExportPersonalData' })
  const canErase = useCan({ roles: ROLES.SA, permission: 'Users.ErasePersonalData' })
  const user = mode && mode.kind !== 'new' ? mode.user : null
  const fullName = (u: UserItem) => `${u.firstName} ${u.lastName}`

  return (
    <>
      <PageHeader
        title={t('nav.users')}
        description={t('pages.users')}
        actions={
          canCreate && (
            <Button color="primary" onClick={() => setMode({ kind: 'new' })}>
              <PlusIcon className="h-4 w-4" /> {t('common.new')}
            </Button>
          )
        }
      />
      <DataTable<UserItem>
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'name', sort: 'firstName', title: t('fields.name'), render: (u) => <span className="font-medium">{fullName(u)}</span> },
          { key: 'username', sort: 'username', title: t('fields.username') },
          { key: 'email', sort: 'email', title: t('fields.email') },
          {
            key: 'status',
            title: t('fields.status'),
            render: (u) => (
              <div className="flex flex-wrap gap-1">
                <Badge size="sm" variant="soft" color={u.isActive ? 'success' : 'default'}>
                  {u.isActive ? t('status.active') : t('status.inactive')}
                </Badge>
                {u.isLocked && (
                  <Badge size="sm" variant="soft" color="danger">
                    {t('status.locked')}
                  </Badge>
                )}
                {!u.emailConfirmed && (
                  <Badge size="sm" variant="soft" color="warning">
                    {t('status.emailUnconfirmed')}
                  </Badge>
                )}
              </div>
            )
          },
          { key: 'createdAt', sort: 'createdAt', title: t('fields.createdAt'), render: (u) => formatDate(u.createdAt) },
          {
            key: 'actions',
            title: '',
            align: 'end',
            render: (u) => (
              <div className="flex justify-end gap-1">
                {canUpdate && (
                  <Button size="xs" variant="text" color="default" iconOnly title={t('common.edit')} onClick={() => setMode({ kind: 'edit', user: u })}>
                    <PencilSquareIcon className="h-4 w-4" />
                  </Button>
                )}
                {canPassword && (
                  <Button size="xs" variant="text" color="default" iconOnly title={t('users.setPassword')} onClick={() => setMode({ kind: 'password', user: u })}>
                    <KeyIcon className="h-4 w-4" />
                  </Button>
                )}
                {canExport && (
                  <Button size="xs" variant="text" color="default" iconOnly title={t('users.exportData')} onClick={() => void run(exportData(u.id).unwrap(), t('users.exported'), t('common.failed'))}>
                    <ArrowDownTrayIcon className="h-4 w-4" />
                  </Button>
                )}
                {canErase && (
                  <Button size="xs" variant="text" color="danger" iconOnly title={t('users.eraseData')} onClick={() => setMode({ kind: 'erase', user: u })}>
                    <NoSymbolIcon className="h-4 w-4" />
                  </Button>
                )}
                {canDelete && (
                  <Button size="xs" variant="text" color="danger" iconOnly title={t('common.delete')} onClick={() => setMode({ kind: 'delete', user: u })}>
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )
          }
        ]}
      />
      <FormModal
        open={mode?.kind === 'new'}
        title={t('users.newTitle')}
        busy={createState.isLoading}
        fields={[
          { name: 'firstName', label: t('fields.firstName'), required: true },
          { name: 'lastName', label: t('fields.lastName'), required: true },
          { name: 'username', label: t('fields.username'), required: true },
          { name: 'email', label: t('fields.email'), type: 'email', required: true },
          { name: 'password', label: t('auth.password'), type: 'password', required: true }
        ]}
        onClose={() => setMode(null)}
        onSubmit={async (v) => {
          const ok = await run(
            create({ firstName: String(v.firstName), lastName: String(v.lastName), username: String(v.username), email: String(v.email), password: String(v.password) }).unwrap(),
            t('common.created'),
            t('common.failed')
          )
          if (ok) setMode(null)
        }}
      />
      <FormModal
        open={mode?.kind === 'edit'}
        title={t('common.editTitle', { name: user ? fullName(user) : '' })}
        busy={updateState.isLoading}
        initial={user ? { name: user.firstName, surname: user.lastName, username: user.username } : undefined}
        fields={[
          { name: 'name', label: t('fields.firstName'), required: true },
          { name: 'surname', label: t('fields.lastName'), required: true },
          { name: 'username', label: t('fields.username'), required: true }
        ]}
        onClose={() => setMode(null)}
        onSubmit={async (v) => {
          const ok = await run(update({ id: user!.id, name: String(v.name), surname: String(v.surname), username: String(v.username) }).unwrap(), t('common.saved'), t('common.failed'))
          if (ok) setMode(null)
        }}
      />
      <FormModal
        open={mode?.kind === 'password'}
        title={t('users.passwordTitle', { name: user ? fullName(user) : '' })}
        busy={passwordState.isLoading}
        submitLabel={t('users.setPassword')}
        fields={[
          { name: 'newPassword', label: t('auth.newPassword'), type: 'password', required: true },
          { name: 'newPasswordConfirm', label: t('auth.newPasswordConfirm'), type: 'password', required: true }
        ]}
        onClose={() => setMode(null)}
        onSubmit={async (v) => {
          const ok = await run(setPassword({ id: user!.id, newPassword: String(v.newPassword), newPasswordConfirm: String(v.newPasswordConfirm) }).unwrap(), t('users.passwordSet'), t('common.failed'))
          if (ok) setMode(null)
        }}
      />
      <ConfirmModal
        open={mode?.kind === 'delete'}
        title={t('common.deleteTitle')}
        message={t('users.deleteMessage', { name: user ? fullName(user) : '' })}
        busy={removeState.isLoading}
        onClose={() => setMode(null)}
        onConfirm={async () => {
          const u = user!
          setMode(null)
          await run(remove(u.id).unwrap(), t('common.deleted', { name: fullName(u) }), t('common.failed'), {
            label: t('common.undo'),
            onClick: () => void run(restore(u.id).unwrap(), t('common.restored', { name: fullName(u) }), t('common.failed'))
          })
        }}
      />
      <ConfirmModal
        open={mode?.kind === 'erase'}
        title={t('users.eraseTitle')}
        message={t('users.eraseMessage', { name: user ? fullName(user) : '' })}
        busy={eraseState.isLoading}
        onClose={() => setMode(null)}
        onConfirm={async () => {
          const u = user!
          if (await run(erase(u.id).unwrap(), t('users.erased', { name: fullName(u) }), t('common.failed'))) setMode(null)
        }}
      />
    </>
  )
}
