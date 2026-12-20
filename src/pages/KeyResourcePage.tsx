import { useState } from 'react'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'
import { Button } from 'gold-ui-kit'
import { PencilSquareIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import type { Guid, KeyItem, KeyRequest, KeyUpdateRequest, Paginate, PageArgs, Restored } from '../api/types'
import { DataTable } from '../components/DataTable'
import { FormModal, type Field } from '../components/FormModal'
import { ConfirmModal } from '../components/ConfirmModal'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

// RTK Query hooks of one key/description resource (roles, permissions, metadata keys).
type QueryHook = (args: PageArgs) => { data?: Paginate<KeyItem>; isFetching: boolean; error?: FetchBaseQueryError | SerializedError }
type MutationHook<A, R> = () => readonly [(arg: A) => { unwrap(): Promise<R> }, { isLoading: boolean }]

export interface KeyResource {
  title: string
  description: string
  useList: QueryHook
  useCreate: MutationHook<KeyRequest, KeyItem>
  useUpdate: MutationHook<KeyUpdateRequest, KeyItem>
  useDelete: MutationHook<Guid, void>
  useRestore: MutationHook<Guid, Restored>
  can: { create?: { roles?: string[]; permission?: string }; update?: { roles?: string[]; permission?: string }; remove?: { roles?: string[]; permission?: string } }
}

/**
 * List, create, edit and delete for a resource made of a key and a description. A delete can be
 * undone from its toast (the API restores soft-deleted rows; there is no list of deleted ones).
 */
export function KeyResourcePage(r: KeyResource) {
  const t = useT()
  const paging = usePaging(20, { search: ['key', 'description'] })
  const list = r.useList(paging.args)
  const [create, createState] = r.useCreate()
  const [update, updateState] = r.useUpdate()
  const [remove, removeState] = r.useDelete()
  const [restore] = r.useRestore()
  const [editing, setEditing] = useState<KeyItem | 'new' | null>(null)
  const [deleting, setDeleting] = useState<KeyItem | null>(null)
  const canCreate = useCan(r.can.create)
  const canUpdate = useCan(r.can.update)
  const canRemove = useCan(r.can.remove)

  const fields: Field[] = [
    { name: 'key', label: t('fields.key'), required: true },
    { name: 'description', label: t('fields.description'), type: 'textarea' }
  ]

  return (
    <>
      <PageHeader
        title={r.title}
        description={r.description}
        actions={
          canCreate && (
            <Button color="primary" onClick={() => setEditing('new')}>
              <PlusIcon className="h-4 w-4" /> {t('common.new')}
            </Button>
          )
        }
      />
      <DataTable<KeyItem>
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'key', sort: 'key', title: t('fields.key'), render: (row) => <span className="font-mono text-sm">{row.key}</span> },
          { key: 'description', sort: 'description', title: t('fields.description') },
          { key: 'createdAt', sort: 'createdAt', title: t('fields.createdAt'), render: (row) => formatDate(row.createdAt) },
          {
            key: 'actions',
            title: '',
            align: 'end',
            render: (row) => (
              <div className="flex justify-end gap-1">
                {canUpdate && (
                  <Button size="xs" variant="text" color="default" iconOnly title={t('common.edit')} onClick={() => setEditing(row)}>
                    <PencilSquareIcon className="h-4 w-4" />
                  </Button>
                )}
                {canRemove && (
                  <Button size="xs" variant="text" color="danger" iconOnly title={t('common.delete')} onClick={() => setDeleting(row)}>
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )
          }
        ]}
      />
      <FormModal
        open={editing !== null}
        title={editing === 'new' ? t('common.newTitle', { name: r.title }) : t('common.editTitle', { name: editing?.key ?? '' })}
        fields={fields}
        initial={editing && editing !== 'new' ? { key: editing.key, description: editing.description } : undefined}
        busy={createState.isLoading || updateState.isLoading}
        onClose={() => setEditing(null)}
        onSubmit={async (v) => {
          const body = { key: String(v.key).trim(), description: String(v.description ?? '').trim() }
          const ok = editing === 'new' ? await run(create(body).unwrap(), t('common.created'), t('common.failed')) : await run(update({ ...body, id: (editing as KeyItem).id }).unwrap(), t('common.saved'), t('common.failed'))
          if (ok) setEditing(null)
        }}
      />
      <ConfirmModal
        open={!!deleting}
        title={t('common.deleteTitle')}
        message={t('common.deleteMessage', { name: deleting?.key ?? '' })}
        busy={removeState.isLoading}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          const item = deleting!
          setDeleting(null)
          await run(remove(item.id).unwrap(), t('common.deleted', { name: item.key }), t('common.failed'), {
            label: t('common.undo'),
            onClick: () => void run(restore(item.id).unwrap(), t('common.restored', { name: item.key }), t('common.failed'))
          })
        }}
      />
    </>
  )
}
