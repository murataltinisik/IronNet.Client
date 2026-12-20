import { useState } from 'react'
import { Badge, Button, Modal } from 'gold-ui-kit'
import { ArrowDownTrayIcon, EyeIcon } from '@heroicons/react/24/outline'
import { useExportLogsMutation, useGetLogsQuery } from '../api/endpoints/system'
import type { LogItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { formatDate } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

// Serilog levels as the API stores them.
const LEVELS = ['Verbose', 'Debug', 'Information', 'Warning', 'Error', 'Fatal']
const levelColor = (l: number) => (l >= 4 ? 'danger' : l === 3 ? 'warning' : l === 2 ? 'primary' : 'default') as 'danger' | 'warning' | 'primary' | 'default'

/** LogsController: application log entries with their request details; export. */
export function LogsPage() {
  const t = useT()
  const paging = usePaging(20, { search: ['message', 'requestPath', 'ipAddress'] })
  const list = useGetLogsQuery(paging.args)
  const [exportLogs, exportState] = useExportLogsMutation()
  const [shown, setShown] = useState<LogItem | null>(null)
  return (
    <>
      <PageHeader
        title={t('nav.logs')}
        description={t('pages.logs')}
        actions={
          <Button variant="outline" color="default" loading={exportState.isLoading} onClick={() => void run(exportLogs().unwrap(), null, t('common.failed'))}>
            <ArrowDownTrayIcon className="h-4 w-4" /> {t('common.export')}
          </Button>
        }
      />
      <DataTable<LogItem>
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'createdAt', sort: 'createdAt', title: t('fields.date'), render: (r) => formatDate(r.createdAt) },
          { key: 'level', sort: 'level', title: t('logs.level'), render: (r) => <Badge size="sm" variant="soft" color={levelColor(r.level)}>{LEVELS[r.level] ?? r.level}</Badge> },
          { key: 'request', sort: 'requestPath', title: t('logs.request'), render: (r) => <span className="font-mono text-xs">{r.requestMethod} {r.requestPath} {r.responseStatusCode ? `→ ${r.responseStatusCode}` : ''}</span> },
          { key: 'message', title: t('logs.message'), render: (r) => <span className="line-clamp-1 max-w-md">{r.message}</span> },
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
      <Modal isOpen={!!shown} onClose={() => setShown(null)} title={shown ? `${LEVELS[shown.level] ?? shown.level} · ${formatDate(shown.createdAt)}` : ''} width={820}>
        {shown && (
          <div className="space-y-3 text-sm">
            <p className="whitespace-pre-wrap">{shown.message}</p>
            <dl className="grid grid-cols-[140px_1fr] gap-x-3 gap-y-1 text-xs">
              {(['requestMethod', 'requestPath', 'responseStatusCode', 'executionTimeMs', 'ipAddress', 'userId', 'correlationId', 'environment'] as const).map((k) => (
                <div key={k} className="contents">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-mono">{String(shown[k] ?? '—')}</dd>
                </div>
              ))}
            </dl>
            {shown.exception && <pre className="max-h-80 overflow-auto rounded-lg bg-red-50 p-3 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-200">{shown.exception}</pre>}
          </div>
        )}
      </Modal>
    </>
  )
}
