import { useState } from 'react'
import { Button, Input, Select } from 'gold-ui-kit'
import { Panel } from '../components/Panel'
import { ClockIcon, LinkIcon, LinkSlashIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Field, Segmented } from '../components/Segmented'
import { useAssignPermissionMutation, useAssignRoleMutation, useGetPermissionLookupQuery, useGetRoleLookupQuery, useUnassignPermissionMutation, useUnassignRoleMutation } from '../api/endpoints/access'
import { useGetUserLookupQuery } from '../api/endpoints/users'
import { PageHeader } from '../components/PageHeader'
import { UserPicker } from '../components/UserPicker'
import { run } from '../lib/run'
import { formatDate } from '../lib/format'
import { useT } from '../i18n'

interface Made {
  id: string
  kind: 'role' | 'permission'
  userId: string
  targetId: string
  createdAt: string
}
const KEY = 'ironnet-client:assignments'
const loadMade = (): Made[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Made[]
  } catch {
    return []
  }
}

/**
 * UserRolesController and UserPermissionsController: POST assigns, DELETE {id} removes. The API has
 * no endpoint that lists a user's assignments, so the ones made here are remembered in this
 * browser; an older one is removed by its id.
 */
export function AssignmentsPage() {
  const t = useT()
  const roles = useGetRoleLookupQuery()
  const permissions = useGetPermissionLookupQuery()
  const users = useGetUserLookupQuery()
  const [assignRole, roleState] = useAssignRoleMutation()
  const [assignPermission, permissionState] = useAssignPermissionMutation()
  const [unassignRole] = useUnassignRoleMutation()
  const [unassignPermission] = useUnassignPermissionMutation()
  const [made, setMade] = useState<Made[]>(loadMade)
  const [form, setForm] = useState({ kind: 'role' as Made['kind'], userId: '', targetId: '' })
  const [byId, setById] = useState({ kind: 'role' as Made['kind'], id: '' })

  const remember = (next: Made[]) => {
    setMade(next)
    localStorage.setItem(KEY, JSON.stringify(next.slice(0, 200)))
  }
  const nameOf = (m: Made) => {
    const user = users.data?.find((u) => u.id === m.userId)?.fullName ?? m.userId
    const list = m.kind === 'role' ? roles.data : permissions.data
    return { user, target: list?.find((x) => x.id === m.targetId)?.key ?? m.targetId }
  }

  const assign = async () => {
    const res =
      form.kind === 'role'
        ? await run(assignRole({ userId: form.userId, roleId: form.targetId }).unwrap(), t('assignments.assigned'), t('common.failed'))
        : await run(assignPermission({ userId: form.userId, permissionId: form.targetId }).unwrap(), t('assignments.assigned'), t('common.failed'))
    if (res) remember([{ id: res.id, kind: form.kind, userId: form.userId, targetId: form.targetId, createdAt: res.createdAt }, ...made])
  }
  const unassign = async (kind: Made['kind'], id: string) => {
    const ok = await run((kind === 'role' ? unassignRole(id) : unassignPermission(id)).unwrap().then(() => true), t('assignments.removed'), t('common.failed'))
    if (ok) remember(made.filter((m) => m.id !== id))
  }

  const targets = (form.kind === 'role' ? roles.data : permissions.data) ?? []
  const kinds = [
    { value: 'role' as const, label: t('assignments.role') },
    { value: 'permission' as const, label: t('assignments.permission') }
  ]
  return (
    <>
      <PageHeader title={t('nav.assignments')} description={t('pages.assignments')} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t('assignments.assign')}
          icon={<LinkIcon className="h-5 w-5" />}
          footer={
            <Button color="primary" loading={roleState.isLoading || permissionState.isLoading} disabled={!form.userId || !form.targetId} onClick={() => void assign()}>
              <LinkIcon className="h-4 w-4" /> {t('assignments.assign')}
            </Button>
          }
        >
          <div className="space-y-4">
            <Segmented value={form.kind} options={kinds} onChange={(kind) => setForm({ ...form, kind, targetId: '' })} />
            <Field label={t('fields.user')}>
              <UserPicker value={form.userId} onChange={(userId) => setForm({ ...form, userId })} />
            </Field>
            <Field label={form.kind === 'role' ? t('assignments.role') : t('assignments.permission')}>
              <Select options={targets.map((x) => ({ value: x.id, label: x.key }))} value={form.targetId} searchable placeholder={t('common.choose')} onChange={(e) => setForm({ ...form, targetId: String(e.target.value) })} />
            </Field>
          </div>
        </Panel>
        <Panel
          title={t('assignments.removeById')}
          icon={<LinkSlashIcon className="h-5 w-5" />}
          footer={
            <Button color="danger" variant="outline" disabled={!byId.id.trim()} onClick={() => void unassign(byId.kind, byId.id.trim())}>
              <TrashIcon className="h-4 w-4" /> {t('assignments.remove')}
            </Button>
          }
        >
          <div className="space-y-4">
            <Segmented value={byId.kind} options={kinds} onChange={(kind) => setById({ ...byId, kind })} />
            <Field label="ID">
              <Input value={byId.id} placeholder="00000000-0000-0000-0000-000000000000" onChange={(e) => setById({ ...byId, id: e.target.value })} className="font-mono" />
            </Field>
          </div>
        </Panel>
      </div>
      <Panel className="mt-6" title={t('assignments.madeHere')} description={t('assignments.noListEndpoint')} icon={<ClockIcon className="h-5 w-5" />} flush>
        {!made.length ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">{t('common.empty')}</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-white/10">
            {made.map((m) => {
              const n = nameOf(m)
              return (
                <li key={m.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${m.kind === 'role' ? 'bg-ink-50 text-ink-700 dark:bg-white/10 dark:text-ink-100' : 'bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300'}`}>
                    {m.kind === 'role' ? t('assignments.role') : t('assignments.permission')}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium text-ink-950 dark:text-white">{n.user}</span>
                    <span className="mx-2 text-slate-300">→</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300">{n.target}</span>
                  </span>
                  <span className="hidden text-xs text-slate-400 sm:block">{formatDate(m.createdAt)}</span>
                  <Button size="xs" variant="text" color="danger" iconOnly title={t('assignments.remove')} onClick={() => void unassign(m.kind, m.id)}>
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>
    </>
  )
}
