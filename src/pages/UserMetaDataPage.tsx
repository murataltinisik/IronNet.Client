import { useState } from 'react'
import { Button } from 'gold-ui-kit'
import { IdentificationIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { EmptyState } from '../components/EmptyState'
import { useCreateUserMetaDataMutation, useDeleteUserMetaDataMutation, useGetMetaDataKeyLookupQuery, useGetUserMetaDataQuery } from '../api/endpoints/metadata'
import type { UserMetaDataItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { FormModal } from '../components/FormModal'
import { PageHeader } from '../components/PageHeader'
import { UserPicker } from '../components/UserPicker'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

/** UserMetaDatasController: a user's values (GET user/{id}/page…), add (POST), remove (DELETE {id}). */
export function UserMetaDataPage() {
  const t = useT()
  const [userId, setUserId] = useState('')
  const paging = usePaging(20, { search: ['key', 'value'] })
  const list = useGetUserMetaDataQuery({ userId, ...paging.args }, { skip: !userId })
  const keys = useGetMetaDataKeyLookupQuery()
  const [create, createState] = useCreateUserMetaDataMutation()
  const [remove] = useDeleteUserMetaDataMutation()
  const [adding, setAdding] = useState(false)
  const canCreate = useCan({ roles: ROLES.SASM, permission: 'UserMetaDatas.Create' })
  const canDelete = useCan({ roles: ROLES.SASM, permission: 'UserMetaDatas.Delete' })

  return (
    <>
      <PageHeader
        title={t('nav.userMetaData')}
        description={t('pages.userMetaData')}
        actions={
          canCreate && (
            <Button color="primary" disabled={!userId} onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" /> {t('common.new')}
            </Button>
          )
        }
      />
      {!userId ? (
        <EmptyState
          icon={IdentificationIcon}
          title={t('common.chooseUser')}
          description={t('pages.userMetaData')}
          action={
            <div className="w-80 max-w-full text-left">
              <UserPicker value={userId} onChange={(id) => (setUserId(id), paging.setPage(1))} />
            </div>
          }
        />
      ) : (
        <DataTable<UserMetaDataItem>
          toolbar={
            <div className="w-full sm:w-72">
              <UserPicker value={userId} onChange={(id) => (setUserId(id), paging.setPage(1))} />
            </div>
          }
          data={list.data}
          loading={list.isFetching}
          error={list.error}
          {...paging.table}
          columns={[
            { key: 'key', sort: 'key', title: t('fields.key'), render: (r) => <span className="font-mono text-sm">{r.key}</span> },
            { key: 'value', sort: 'value', title: t('fields.value') },
            { key: 'createdAt', sort: 'createdAt', title: t('fields.createdAt'), render: (r) => formatDate(r.createdAt) },
            {
              key: 'actions',
              title: '',
              align: 'end',
              render: (r) =>
                canDelete && (
                  <Button size="xs" variant="text" color="danger" iconOnly title={t('common.delete')} onClick={() => void run(remove(r.id).unwrap(), t('common.deleted', { name: r.key }), t('common.failed'))}>
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                )
            }
          ]}
        />
      )}
      <FormModal
        open={adding}
        title={t('userMetaData.addTitle')}
        busy={createState.isLoading}
        fields={[
          { name: 'metaDataKeyId', label: t('fields.key'), type: 'select', required: true, options: (keys.data ?? []).map((k) => ({ value: k.id, label: k.key })) },
          { name: 'value', label: t('fields.value'), required: true }
        ]}
        onClose={() => setAdding(false)}
        onSubmit={async (v) => {
          const ok = await run(create({ userId, metaDataKeyId: String(v.metaDataKeyId), value: String(v.value) }).unwrap(), t('common.created'), t('common.failed'))
          if (ok) setAdding(false)
        }}
      />
    </>
  )
}
