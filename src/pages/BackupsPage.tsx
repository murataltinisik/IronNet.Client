import { useState } from 'react'
import { Badge, Button } from 'gold-ui-kit'
import { ArrowDownTrayIcon, PlusIcon } from '@heroicons/react/24/outline'
import { useCreateBackupMutation, useDownloadBackupMutation, useGetBackupsQuery } from '../api/endpoints/system'
import { BackupFileType, BackupStatusType, type BackupItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { FormModal } from '../components/FormModal'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatBytes } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

const statusColor = (s: BackupStatusType | null) => (s === BackupStatusType.Completed ? 'success' : s === BackupStatusType.Failed ? 'danger' : 'warning')

/** BackupsController: list, create (waits until the archive is written), download. */
export function BackupsPage() {
  const t = useT()
  const paging = usePaging(20, { search: ['fileName'] })
  const list = useGetBackupsQuery(paging.args)
  const [create, createState] = useCreateBackupMutation()
  const [download, downloadState] = useDownloadBackupMutation()
  const [adding, setAdding] = useState(false)
  const canCreate = useCan({ roles: ROLES.SASM, permission: 'Backups.Create' })
  const canDownload = useCan({ roles: ROLES.SASM, permission: 'Backups.Download' })
  return (
    <>
      <PageHeader
        title={t('nav.backups')}
        description={t('pages.backups')}
        actions={
          canCreate && (
            <Button color="primary" onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" /> {t('backups.create')}
            </Button>
          )
        }
      />
      <DataTable<BackupItem>
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'fileName', sort: 'fileName', title: t('backups.file'), render: (b) => <span className="font-mono text-xs">{b.fileName ?? '—'}</span> },
          { key: 'fileSize', sort: 'fileSize', title: t('backups.size'), render: (b) => formatBytes(b.fileSize) },
          { key: 'fileType', sort: 'fileType', title: t('backups.type'), render: (b) => (b.fileType == null ? '—' : BackupFileType[b.fileType]) },
          { key: 'status', sort: 'status', title: t('fields.status'), render: (b) => <Badge size="sm" variant="soft" color={statusColor(b.status)}>{b.status == null ? '—' : BackupStatusType[b.status]}</Badge> },
          { key: 'processTime', sort: 'processTime', title: t('backups.duration'), render: (b) => (b.processTime == null ? '—' : `${(b.processTime / 1000).toFixed(1)} s`) },
          { key: 'user', title: t('fields.user'), render: (b) => [b.userName, b.userSurname].filter(Boolean).join(' ') || '—' },
          {
            key: 'actions',
            title: '',
            align: 'end',
            render: (b) =>
              canDownload &&
              b.status === BackupStatusType.Completed && (
                <Button size="xs" variant="text" color="default" loading={downloadState.isLoading && downloadState.originalArgs?.id === b.id} onClick={() => void run(download({ id: b.id, fileName: b.fileName ?? 'backup.zip' }).unwrap(), null, t('common.failed'))}>
                  <ArrowDownTrayIcon className="h-4 w-4" /> {t('backups.download')}
                </Button>
              )
          }
        ]}
      />
      <FormModal
        open={adding}
        title={t('backups.create')}
        busy={createState.isLoading}
        submitLabel={t('backups.create')}
        fields={[{ name: 'fileName', label: t('backups.name'), placeholder: 'backup', hint: t('backups.hint') }]}
        onClose={() => setAdding(false)}
        onSubmit={async (v) => {
          const ok = await run(create({ fileName: String(v.fileName ?? '').trim() || null }).unwrap(), t('backups.created'), t('common.failed'))
          if (ok) setAdding(false)
        }}
      />
    </>
  )
}
