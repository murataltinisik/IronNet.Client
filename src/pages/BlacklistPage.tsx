import { useState } from 'react'
import { Badge, Button } from 'gold-ui-kit'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useCreateBlackListIpMutation, useDeleteBlackListIpMutation, useGetBlackListIpsQuery, useRestoreBlackListIpMutation } from '../api/endpoints/system'
import type { BlackListIpItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { FormModal } from '../components/FormModal'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatDate, toIso } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

/** BlackListIpsController: blocked addresses; add, remove (undo restores it). */
export function BlacklistPage() {
  const t = useT()
  const paging = usePaging(20, { search: ['ipAddress', 'reason'] })
  const list = useGetBlackListIpsQuery(paging.args)
  const [create, createState] = useCreateBlackListIpMutation()
  const [remove] = useDeleteBlackListIpMutation()
  const [restore] = useRestoreBlackListIpMutation()
  const [adding, setAdding] = useState(false)
  const canCreate = useCan({ roles: ROLES.SASM, permission: 'BlackListIps.Create' })
  const canDelete = useCan({ roles: ROLES.SASM, permission: 'BlackListIps.Delete' })
  return (
    <>
      <PageHeader
        title={t('nav.blacklist')}
        description={t('pages.blacklist')}
        actions={
          canCreate && (
            <Button color="primary" onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" /> {t('common.new')}
            </Button>
          )
        }
      />
      <DataTable<BlackListIpItem>
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'ipAddress', sort: 'ipAddress', title: t('fields.ip'), render: (r) => <span className="font-mono">{r.ipAddress}</span> },
          { key: 'reason', sort: 'reason', title: t('blacklist.reason'), render: (r) => r.reason ?? '—' },
          {
            key: 'kind',
            title: t('fields.status'),
            render: (r) => (
              <div className="flex gap-1">
                <Badge size="sm" variant="soft" color={r.isActive ? 'danger' : 'default'}>
                  {r.isActive ? t('blacklist.blocked') : t('status.inactive')}
                </Badge>
                {r.isAutomatic && (
                  <Badge size="sm" variant="soft" color="warning">
                    {t('blacklist.automatic')}
                  </Badge>
                )}
              </div>
            )
          },
          { key: 'expiresAt', sort: 'expiresAt', title: t('fields.expiresAt'), render: (r) => formatDate(r.expiresAt) },
          { key: 'createdAt', sort: 'createdAt', title: t('fields.createdAt'), render: (r) => formatDate(r.createdAt) },
          {
            key: 'actions',
            title: '',
            align: 'end',
            render: (r) =>
              canDelete && (
                <Button
                  size="xs"
                  variant="text"
                  color="danger"
                  iconOnly
                  title={t('common.delete')}
                  onClick={() =>
                    void run(remove(r.id).unwrap(), t('common.deleted', { name: r.ipAddress }), t('common.failed'), {
                      label: t('common.undo'),
                      onClick: () => void run(restore(r.id).unwrap(), t('common.restored', { name: r.ipAddress }), t('common.failed'))
                    })
                  }
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              )
          }
        ]}
      />
      <FormModal
        open={adding}
        title={t('blacklist.addTitle')}
        busy={createState.isLoading}
        fields={[
          { name: 'ipAddress', label: t('fields.ip'), required: true, placeholder: '203.0.113.7' },
          { name: 'reason', label: t('blacklist.reason'), type: 'textarea' },
          { name: 'expiresAt', label: t('fields.expiresAt'), type: 'datetime', hint: t('blacklist.expiryHint') }
        ]}
        onClose={() => setAdding(false)}
        onSubmit={async (v) => {
          const ok = await run(create({ ipAddress: String(v.ipAddress).trim(), reason: String(v.reason ?? '') || null, expiresAt: toIso(String(v.expiresAt ?? '')) }).unwrap(), t('common.created'), t('common.failed'))
          if (ok) setAdding(false)
        }}
      />
    </>
  )
}
