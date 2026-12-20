import { useState } from 'react'
import { Badge, Button, Modal } from 'gold-ui-kit'
import { ArrowDownTrayIcon, EyeIcon } from '@heroicons/react/24/outline'
import { useExportAuditLogsMutation, useGetAuditLogsQuery } from '../api/endpoints/system'
import type { AuditLogItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/PageHeader'
import { UserPicker } from '../components/UserPicker'
import { usePaging } from '../components/usePaging'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

const pretty = (json: string | null) => {
  if (!json) return '—'
  try {
    return JSON.stringify(JSON.parse(json), null, 2)
  } catch {
    return json
  }
}

/** AuditLogsController: all records or one user's (GET user/{id}/page…), with the before/after values; export. */
export function AuditLogsPage() {
  const t = useT()
  const [userId, setUserId] = useState('')
  const paging = usePaging(20, { search: ['action', 'entityName', 'commandName', 'ipAddress'] })
  const list = useGetAuditLogsQuery({ ...paging.args, userId: userId || undefined })
  const [exportLogs, exportState] = useExportAuditLogsMutation()
  const [shown, setShown] = useState<AuditLogItem | null>(null)
  return (
    <>
      <PageHeader
        title={t('nav.auditLogs')}
        description={t('pages.auditLogs')}
        actions={
          <Button variant="outline" color="default" loading={exportState.isLoading} onClick={() => void run(exportLogs().unwrap(), null, t('common.failed'))}>
            <ArrowDownTrayIcon className="h-4 w-4" /> {t('common.export')}
          </Button>
        }
      />
      <DataTable<AuditLogItem>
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
          { key: 'createdAt', sort: 'createdAt', title: t('fields.date'), render: (r) => formatDate(r.createdAt) },
          { key: 'action', sort: 'action', title: t('auditLogs.action'), render: (r) => <Badge size="sm" variant="soft">{r.action}</Badge> },
          { key: 'entityName', sort: 'entityName', title: t('auditLogs.entity'), render: (r) => <span className="font-mono text-xs">{r.entityName}</span> },
          { key: 'commandName', sort: 'commandName', title: t('auditLogs.command'), render: (r) => <span className="font-mono text-xs">{r.commandName}</span> },
          { key: 'ipAddress', sort: 'ipAddress', title: t('fields.ip') },
          {
            key: 'detail',
            title: '',
            align: 'end',
            render: (r) => (
              <Button size="xs" variant="text" color="default" iconOnly title={t('common.details')} onClick={() => setShown(r)}>
                <EyeIcon className="h-4 w-4" />
              </Button>
            )
          }
        ]}
      />
      <Modal isOpen={!!shown} onClose={() => setShown(null)} title={shown ? `${shown.action} · ${shown.entityName}` : ''} width={820}>
        {shown && (
          <div className="grid gap-3 md:grid-cols-2">
            {(['oldData', 'newData'] as const).map((k) => (
              <div key={k}>
                <div className="mb-1 text-xs font-semibold uppercase text-slate-500">{t(`auditLogs.${k}`)}</div>
                <pre className="max-h-96 overflow-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">{pretty(shown[k])}</pre>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  )
}
