import { useState } from 'react'
import { Alert, Badge, Button, Clipboard, Modal, Otp, Switch } from 'gold-ui-kit'
import { ArrowPathIcon, PlusIcon } from '@heroicons/react/24/outline'
import { useCreateApiKeyMutation, useGetApiKeysQuery, useRegenerateApiKeyMutation, useSendApiKeyCodeMutation, useUpdateApiKeyStatusMutation } from '../api/endpoints/system'
import type { ApiKeyItem } from '../api/types'
import { DataTable } from '../components/DataTable'
import { FormModal } from '../components/FormModal'
import { PageHeader } from '../components/PageHeader'
import { usePaging } from '../components/usePaging'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { formatDate, toIso } from '../lib/format'
import { run } from '../lib/run'
import { useT } from '../i18n'

/** ApiKeysController: list, create (secret shown once), enable/disable, regenerate with an e-mailed code. */
export function ApiKeysPage() {
  const t = useT()
  const paging = usePaging(20, { search: ['name'] })
  const list = useGetApiKeysQuery(paging.args)
  const [create, createState] = useCreateApiKeyMutation()
  const [setStatus] = useUpdateApiKeyStatusMutation()
  const [sendCode, sendState] = useSendApiKeyCodeMutation()
  const [regenerate, regenerateState] = useRegenerateApiKeyMutation()
  const [adding, setAdding] = useState(false)
  const [secret, setSecret] = useState<string | null>(null)
  const [regenerating, setRegenerating] = useState<ApiKeyItem | null>(null)
  const [codeSent, setCodeSent] = useState(false)
  const [code, setCode] = useState('')
  const canCreate = useCan({ roles: ROLES.SA, permission: 'ApiKeys.Create' })
  const canStatus = useCan({ roles: ROLES.SA, permission: 'ApiKeys.UpdateStatus' })

  const closeRegenerate = () => {
    setRegenerating(null)
    setCodeSent(false)
    setCode('')
  }

  return (
    <>
      <PageHeader
        title={t('nav.apiKeys')}
        description={t('pages.apiKeys')}
        actions={
          canCreate && (
            <Button color="primary" onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" /> {t('common.new')}
            </Button>
          )
        }
      />
      <DataTable<ApiKeyItem>
        data={list.data}
        loading={list.isFetching}
        error={list.error}
        {...paging.table}
        columns={[
          { key: 'name', sort: 'name', title: t('fields.name'), render: (k) => <span className="font-medium">{k.name}</span> },
          {
            key: 'isActive',
            title: t('fields.status'),
            render: (k) =>
              canStatus ? (
                <Switch checked={k.isActive} color="success" onChange={(e) => void run(setStatus({ id: k.id, isActive: e.target.checked }).unwrap(), t('common.saved'), t('common.failed'))} />
              ) : (
                <Badge size="sm" variant="soft" color={k.isActive ? 'success' : 'default'}>
                  {k.isActive ? t('status.active') : t('status.inactive')}
                </Badge>
              )
          },
          { key: 'expiresAt', sort: 'expiresAt', title: t('fields.expiresAt'), render: (k) => formatDate(k.expiresAt) },
          { key: 'lastUsedAt', sort: 'lastUsedAt', title: t('apiKeys.lastUsed'), render: (k) => formatDate(k.lastUsedAt) },
          { key: 'createdAt', sort: 'createdAt', title: t('fields.createdAt'), render: (k) => formatDate(k.createdAt) },
          {
            key: 'actions',
            title: '',
            align: 'end',
            render: (k) => (
              <Button size="xs" variant="text" color="default" onClick={() => setRegenerating(k)}>
                <ArrowPathIcon className="h-4 w-4" /> {t('apiKeys.regenerate')}
              </Button>
            )
          }
        ]}
      />
      <FormModal
        open={adding}
        title={t('apiKeys.newTitle')}
        busy={createState.isLoading}
        fields={[
          { name: 'name', label: t('fields.name'), required: true },
          { name: 'expiresAt', label: t('fields.expiresAt'), type: 'datetime', hint: t('apiKeys.expiryHint') }
        ]}
        onClose={() => setAdding(false)}
        onSubmit={async (v) => {
          const res = await run(create({ name: String(v.name), expiresAt: toIso(String(v.expiresAt ?? '')) }).unwrap(), null, t('common.failed'))
          if (res) {
            setAdding(false)
            setSecret(res.apiKey)
          }
        }}
      />
      <Modal isOpen={!!secret} onClose={() => setSecret(null)} title={t('apiKeys.secretTitle')} width={560}>
        <Alert color="warning" variant="filled" description={t('apiKeys.secretOnce')} className="mb-3" />
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-3 font-mono text-sm break-all dark:bg-slate-800">
          <span className="min-w-0 flex-1">{secret}</span>
          <Clipboard text={secret ?? ''} />
        </div>
      </Modal>
      <Modal
        isOpen={!!regenerating}
        onClose={closeRegenerate}
        title={t('apiKeys.regenerateTitle', { name: regenerating?.name ?? '' })}
        width={480}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="text" color="default" onClick={closeRegenerate}>
              {t('common.cancel')}
            </Button>
            {codeSent ? (
              <Button
                color="primary"
                loading={regenerateState.isLoading}
                disabled={code.length < 6}
                onClick={async () => {
                  const res = await run(regenerate({ id: regenerating!.id, code }).unwrap(), null, t('common.failed'))
                  if (res) {
                    closeRegenerate()
                    setSecret(res.key)
                  }
                }}
              >
                {t('apiKeys.regenerate')}
              </Button>
            ) : (
              <Button color="primary" loading={sendState.isLoading} onClick={async () => setCodeSent(!!(await run(sendCode().unwrap(), t('apiKeys.codeSent'), t('common.failed'))))}>
                {t('auth.sendCode')}
              </Button>
            )}
          </div>
        }
      >
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">{codeSent ? t('apiKeys.enterCode') : t('apiKeys.regenerateHint')}</p>
        {codeSent && <Otp digits={6} onChangeCode={setCode} />}
      </Modal>
    </>
  )
}
