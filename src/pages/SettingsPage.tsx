import { useState } from 'react'
import { Button } from 'gold-ui-kit'
import { Segmented } from '../components/Segmented'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useCreateUserSettingMutation, useDeleteUserSettingMutation, useGetMySettingsQuery, useGetUserSettingsQuery } from '../api/endpoints/metadata'
import { UserSettingKeyType, type UserSettingItem } from '../api/types'
import { DataTable, type Column } from '../components/DataTable'
import { FormModal } from '../components/FormModal'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

const KEYS = Object.entries(UserSettingKeyType).filter(([, v]) => typeof v === 'number') as [string, number][]

/** UserSettingsController: the signed-in user's own settings, and (administrators) everyone's. */
export function SettingsPage() {
  const t = useT()
  const canAll = useCan({ roles: ROLES.SA, permission: 'UserSettings.List' })
  const [tab, setTab] = useState<'mine' | 'all'>('mine')
  const mine = usePaging()
  const all = usePaging()
  const myList = useGetMySettingsQuery(mine.args, { skip: tab !== 'mine' })
  const allList = useGetUserSettingsQuery(all.args, { skip: tab !== 'all' })
  const [create, createState] = useCreateUserSettingMutation()
  const [remove] = useDeleteUserSettingMutation()
  const [adding, setAdding] = useState(false)

  const columns: Column<UserSettingItem>[] = [
    { key: 'key', title: t('fields.key'), render: (r) => <span className="font-mono text-sm">{UserSettingKeyType[r.key] ?? r.key}</span> },
    { key: 'value', title: t('fields.value') },
    { key: 'createdAt', title: t('fields.createdAt'), render: (r) => formatDate(r.createdAt) }
  ]

  const mineTable = (
        <DataTable<UserSettingItem>
          data={myList.data}
          loading={myList.isFetching}
          error={myList.error}
          page={mine.page}
          size={mine.size}
          onPage={mine.setPage}
          columns={[
            ...columns,
            {
              key: 'actions',
              title: '',
              align: 'end',
              render: (r) => (
                <Button size="xs" variant="text" color="danger" iconOnly title={t('common.delete')} onClick={() => void run(remove(r.id).unwrap(), t('common.deleted', { name: UserSettingKeyType[r.key] }), t('common.failed'))}>
                  <TrashIcon className="h-4 w-4" />
                </Button>
              )
            }
          ]}
        />
  )
  const allTable = (
        <DataTable<UserSettingItem>
          data={allList.data}
          loading={allList.isFetching}
          error={allList.error}
          page={all.page}
          size={all.size}
          onPage={all.setPage}
          columns={[{ key: 'userId', title: t('fields.user'), render: (r) => <span className="font-mono text-xs">{r.userId}</span> }, ...columns]}
        />
  )

  return (
    <>
      <PageHeader
        title={t('nav.settings')}
        description={t('pages.settings')}
        actions={
          tab === 'mine' && (
            <Button color="primary" onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" /> {t('common.new')}
            </Button>
          )
        }
      />
      {canAll && (
        <div className="mb-4 max-w-sm">
          <Segmented
            value={tab}
            options={[
              { value: 'mine', label: t('settings.mine') },
              { value: 'all', label: t('settings.all') }
            ]}
            onChange={setTab}
          />
        </div>
      )}
      {tab === 'mine' ? mineTable : allTable}
      <FormModal
        open={adding}
        title={t('settings.addTitle')}
        busy={createState.isLoading}
        fields={[
          { name: 'key', label: t('fields.key'), type: 'select', required: true, options: KEYS.map(([label, value]) => ({ value, label })) },
          { name: 'value', label: t('fields.value'), required: true, hint: t('settings.valueHint') }
        ]}
        onClose={() => setAdding(false)}
        onSubmit={async (v) => {
          const ok = await run(create({ key: Number(v.key) as UserSettingKeyType, value: String(v.value) }).unwrap(), t('common.created'), t('common.failed'))
          if (ok) setAdding(false)
        }}
      />
    </>
  )
}
