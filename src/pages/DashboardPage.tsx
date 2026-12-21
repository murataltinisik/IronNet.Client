import { useMemo, useState, type ComponentType, type ReactNode, type SVGProps } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Skeleton } from 'gold-ui-kit'
import {
  ArrowUpRightIcon,
  CircleStackIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  CpuChipIcon,
  ServerStackIcon,
  ShieldCheckIcon,
  UsersIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline'
import { useDisableMaintenanceMutation, useEnableMaintenanceMutation, useGetAuditLogsQuery, useGetSystemInfoQuery } from '../api/endpoints/system'
import { useGetUsersQuery } from '../api/endpoints/users'
import { useGetRolesQuery } from '../api/endpoints/access'
import { errorText } from '../api/errors'
import { FormModal } from '../components/FormModal'
import { Panel } from '../components/Panel'
import { useMenu } from '../components/shell/menu'
import { describe } from '../components/shell/TopNav'
import { useCan, useSession } from '../app/hooks'
import { NAV, ROLES } from '../app/nav'
import { formatDate, toIso } from '../lib/format'
import { run } from '../lib/run'
import { currentLanguage, useT } from '../i18n'

type Icon = ComponentType<SVGProps<SVGSVGElement>>
const need = (path: string) => NAV.find((n) => n.path === path)?.need

/** SystemControlController and a summary of the lists the user may see; maintenance mode on/off. */
export function DashboardPage() {
  const t = useT()
  const session = useSession()
  // GetSystemInfoQuery is for SUPER_ADMIN only: other users would get 403 on every poll.
  const canInfo = useCan({ roles: ['SUPER_ADMIN'] })
  const info = useGetSystemInfoQuery(undefined, { pollingInterval: 30000, skip: !canInfo })
  const canUsers = useCan(need('/users'))
  const canRoles = useCan(need('/roles'))
  const canAudit = useCan(need('/audit-logs'))
  const users = useGetUsersQuery({ page: 1, size: 1 }, { skip: !canUsers })
  const roles = useGetRolesQuery({ page: 1, size: 1 }, { skip: !canRoles })
  // The charts read the latest entries (the API pages at most 100); the timeline shows the first six.
  const audit = useGetAuditLogsQuery({ page: 1, size: 100 }, { skip: !canAudit })
  const [enable, enableState] = useEnableMaintenanceMutation()
  const [disable, disableState] = useDisableMaintenanceMutation()
  const [maintenance, setMaintenance] = useState(false)
  const canMaintain = useCan({ roles: ROLES.SASM, permission: 'System.Maintenance' })
  const d = info.data

  const hour = new Date().getHours()
  const greeting = t(`dashboard.greeting.${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}`)
  const today = new Date().toLocaleDateString(currentLanguage() === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const healthy = !!d && d.database.isConnected && d.cache.isConnected
  const memory = d ? Math.round((d.server.usedMemoryMb / Math.max(1, d.server.totalMemoryMb)) * 100) : 0

  const items = audit.data?.items ?? []

  return (
    <div className="space-y-5">
      {/* The greeting: who is signed in, how the system is, and the maintenance switch. */}
      <section className="flex flex-col gap-5 pb-1 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium capitalize text-ink-500 dark:text-ink-400">{today}</p>
          <h1 className="mt-0.5 text-xl font-bold leading-tight tracking-tight text-ink-950 dark:text-white">
            {greeting}, {session?.firstName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {d ? (
              <>
                <span className={`chip ${healthy ? 'chip-up' : 'chip-down'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${healthy ? 'bg-[#0c5132] dark:bg-mint-300' : 'bg-[#8e1f0b] dark:bg-rose-300'}`} />
                  {healthy ? t('dashboard.allHealthy') : t('dashboard.someDown')}
                </span>
                <span className="chip chip-info">{d.application.environment}</span>
                <span className="chip chip-flat">
                  {d.application.name} v{d.application.version}
                </span>
              </>
            ) : (
              info.isLoading && <Skeleton width={220} height={24} rounded="full" />
            )}
          </div>
        </div>
        {canMaintain && (
          <div className="flex flex-wrap gap-2">
            <Button color="primary" onClick={() => setMaintenance(true)}>
              <WrenchScrewdriverIcon className="h-4 w-4" /> {t('dashboard.maintenanceOn')}
            </Button>
            <Button variant="outline" color="default" disabled={disableState.isLoading} onClick={() => void run(disable().unwrap(), t('dashboard.maintenanceOffDone'), t('common.failed'))}>
              {t('dashboard.maintenanceOff')}
            </Button>
          </div>
        )}
      </section>

      {info.error && <Alert color="danger" variant="filled" title={t('common.loadFailed')} description={errorText(info.error, t('common.loadFailed'))} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {canUsers && <Stat icon={UsersIcon} label={t('dashboard.kpiUsers')} value={users.data?.totalItems?.toLocaleString()} loading={users.isLoading} to="/users" foot={<span className="chip chip-flat">{t('dashboard.viewAll')}</span>} />}
        {canRoles && <Stat icon={ShieldCheckIcon} label={t('dashboard.kpiRoles')} value={roles.data?.totalItems?.toLocaleString()} loading={roles.isLoading} to="/roles" foot={<span className="chip chip-flat">{t('dashboard.viewAll')}</span>} />}
        {canInfo && <Stat icon={ClockIcon} label={t('dashboard.kpiUptime')} value={d?.runtime.uptime} loading={info.isLoading} foot={d && <span className="chip chip-up">.NET {d.runtime.dotNetVersion}</span>} />}
        {canInfo && (
        <Stat icon={CpuChipIcon} label={t('dashboard.kpiMemory')} value={d ? `%${memory}` : undefined} loading={info.isLoading} foot={d && <span className="text-xs text-ink-400">{t('dashboard.ofTotal', { used: d.server.usedMemoryMb, total: d.server.totalMemoryMb })}</span>}>
          {d && <TickMeter value={memory} />}
        </Stat>
        )}
      </div>

      {canAudit && (
        <div className="grid gap-4 xl:grid-cols-3">
          <section className="surface p-4 xl:col-span-2">
            <CardHead title={t('dashboard.activity')} hint={t('dashboard.activityHint')} />
            {audit.isLoading ? <Skeleton width="100%" height={240} rounded="lg" /> : <ActivityChart items={items} />}
          </section>
          <section className="surface p-4">
            <CardHead title={t('dashboard.kinds')} hint={t('dashboard.kindsHint')} />
            {audit.isLoading ? <Skeleton width="100%" height={240} rounded="lg" /> : <KindsDonut items={items} />}
          </section>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        {canInfo && (
        <Panel title={t('dashboard.health')} description={t('dashboard.healthHint')} icon={<CircleStackIcon className="h-5 w-5" />}>
          {!d ? (
            <Skeleton width="100%" height={140} rounded="lg" />
          ) : (
            <ul className="space-y-2.5">
              <Service name={t('dashboard.api')} ok detail={`.NET ${d.runtime.dotNetVersion}`} />
              <Service name={t('dashboard.database')} ok={d.database.isConnected} ms={d.database.pingMs} />
              <Service name={t('dashboard.cache')} ok={d.cache.isConnected} ms={d.cache.pingMs} />
            </ul>
          )}
        </Panel>
        )}

        {canInfo && (
        <Panel title={t('dashboard.server')} description={t('dashboard.serverHint')} icon={<ServerStackIcon className="h-5 w-5" />}>
          {!d ? (
            <Skeleton width="100%" height={140} rounded="lg" />
          ) : (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              <Fact label={t('dashboard.host')} value={d.server.hostName} />
              <Fact label={t('dashboard.os')} value={d.server.operatingSystem} />
              <Fact label="CPU" value={t('dashboard.cores', { count: d.server.cpuCoreCount })} />
              <Fact label=".NET" value={d.runtime.dotNetVersion} />
              <Fact label={t('dashboard.time')} value={formatDate(d.time.utcNow)} />
              <Fact label="PID" value={d.runtime.processId} />
            </dl>
          )}
        </Panel>
        )}

        {canAudit ? (
          <Panel
            title={t('dashboard.recentActivity')}
            description={t('dashboard.recentHint')}
            icon={<ClipboardDocumentListIcon className="h-5 w-5" />}
            actions={
              <Link to="/audit-logs" className="chip chip-flat hover:bg-ink-200 dark:hover:bg-white/15">
                {t('dashboard.viewAll')}
              </Link>
            }
          >
            {audit.isLoading ? (
              <Skeleton width="100%" height={140} rounded="lg" />
            ) : !items.length ? (
              <p className="py-8 text-center text-sm text-ink-400">{t('dashboard.noActivity')}</p>
            ) : (
              <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-ink-100 dark:before:bg-white/10">
                {items.slice(0, 6).map((a) => (
                  <li key={a.id} className="relative flex gap-3 pl-6">
                    <span className={`absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-[3px] border-white dark:border-ink-900 ${KIND_DOT[kindOf(a.action)]}`} />
                    <div className="min-w-0 flex-1 text-sm">
                      <div className="truncate">
                        <span className="font-medium text-ink-950 dark:text-white">{a.entityName}</span> <span className="text-ink-500">· {a.action}</span>
                      </div>
                      <div className="text-xs text-ink-400">
                        {formatDate(a.createdAt)}
                        {a.ipAddress && ` · ${a.ipAddress}`}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        ) : (
          <QuickLinks />
        )}
      </div>

      {canAudit && <QuickLinks wide />}

      <FormModal
        open={maintenance}
        title={t('dashboard.maintenanceOn')}
        busy={enableState.isLoading}
        submitLabel={t('dashboard.maintenanceOn')}
        fields={[
          { name: 'message', label: t('dashboard.maintenanceMessage'), type: 'textarea' },
          { name: 'reason', label: t('dashboard.maintenanceReason') },
          { name: 'isPlanned', label: t('dashboard.planned'), type: 'switch' },
          { name: 'scheduledDownTime', label: t('dashboard.scheduledAt'), type: 'datetime' }
        ]}
        onClose={() => setMaintenance(false)}
        onSubmit={async (v) => {
          const ok = await run(
            enable({ message: String(v.message ?? '') || null, reason: String(v.reason ?? '') || null, isPlanned: !!v.isPlanned, scheduledDownTime: toIso(String(v.scheduledDownTime ?? '')) }).unwrap(),
            t('dashboard.maintenanceOnDone'),
            t('common.failed')
          )
          if (ok) setMaintenance(false)
        }}
      />
    </div>
  )
}

type Kind = 'Create' | 'Update' | 'Delete' | 'Other'
const KINDS: Kind[] = ['Create', 'Update', 'Delete', 'Other']
const kindOf = (action: string): Kind => (action === 'Create' || action === 'Update' || action === 'Delete' ? action : 'Other')
const KIND_DOT: Record<Kind, string> = { Create: 'bg-mint-500', Update: 'bg-sky-400', Delete: 'bg-rose-500', Other: 'bg-ink-300' }
// The same colours as SVG strokes for the ring.
const KIND_STROKE: Record<Kind, string> = { Create: '#14b886', Update: '#38bdf8', Delete: '#f43f5e', Other: '#a9b2c0' }

function CardHead({ title, hint, right }: { title: string; hint?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-ink-950 dark:text-white">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{hint}</p>}
      </div>
      {right}
    </div>
  )
}

/** A figure card: what it counts, the number large, and a line under it. */
function Stat({ icon: I, label, value, loading, foot, to, children }: { icon: Icon; label: string; value?: ReactNode; loading?: boolean; foot?: ReactNode; to?: string; children?: ReactNode }) {
  const body = (
    <div className="surface group flex h-full flex-col p-4 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-ink-700 underline decoration-ink-300 decoration-dotted underline-offset-4 dark:text-ink-300 dark:decoration-ink-600">{label}</span>
        <span className={`grid h-7 w-7 place-items-center rounded-lg text-ink-500 transition-colors ${to ? 'group-hover:bg-ink-950/[0.06] group-hover:text-ink-950 dark:text-ink-400 dark:group-hover:bg-white/10 dark:group-hover:text-white' : 'dark:text-ink-400'}`}>
          {to ? <ArrowUpRightIcon className="h-4 w-4" /> : <I className="h-[18px] w-[18px]" />}
        </span>
      </div>
      <div className="mt-2 text-2xl font-bold leading-none tracking-tight tabular-nums text-ink-950 dark:text-white">{loading ? <Skeleton width={90} height={24} rounded="md" /> : (value ?? '—')}</div>
      {children && <div className="mt-4">{children}</div>}
      {foot && <div className="mt-auto pt-4">{foot}</div>}
    </div>
  )
  return to ? <Link to={to}>{body}</Link> : body
}

/** A row of thin ticks filled up to the value: green, then amber and red as it gets high. */
function TickMeter({ value }: { value: number }) {
  const ticks = 36
  const on = Math.round((Math.min(100, value) / 100) * ticks)
  const color = value > 85 ? 'bg-rose-500' : value > 65 ? 'bg-amber-400' : 'bg-mint-500'
  return (
    <div className="flex h-8 gap-[3px]" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      {Array.from({ length: ticks }, (_, i) => (
        <span key={i} className={`flex-1 rounded-full ${i < on ? color : 'bg-ink-100 dark:bg-white/10'} ${i === on - 1 ? 'opacity-70' : ''}`} />
      ))}
    </div>
  )
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** Changes per day over the last two weeks: striped columns, the filled part the day's count; hover tells the kinds. */
function ActivityChart({ items }: { items: { action: string; createdAt: string }[] }) {
  const t = useT()
  const locale = currentLanguage() === 'tr' ? 'tr-TR' : 'en-GB'
  const days = useMemo(() => {
    const out: { date: Date; counts: Record<Kind, number>; total: number }[] = []
    const today = new Date()
    for (let i = 13; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
      out.push({ date, counts: { Create: 0, Update: 0, Delete: 0, Other: 0 }, total: 0 })
    }
    const byKey = new Map(out.map((d) => [dayKey(d.date), d]))
    for (const a of items) {
      const day = byKey.get(dayKey(new Date(a.createdAt)))
      if (!day) continue
      day.counts[kindOf(a.action)]++
      day.total++
    }
    return out
  }, [items])
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...days.map((d) => d.total))
  const shown = hover ?? days.length - 1
  if (!days.some((d) => d.total)) return <p className="grid h-56 place-items-center text-sm text-ink-400">{t('dashboard.noActivity')}</p>
  return (
    <div>
      <div className="flex h-56 items-end gap-1.5 sm:gap-2.5" onMouseLeave={() => setHover(null)}>
        {days.map((d, i) => {
          const active = i === shown
          const height = d.total ? Math.max(6, (d.total / max) * 100) : 0
          return (
            <div key={i} className="relative flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)}>
              <span className="hatch absolute inset-0 rounded-md text-ink-200/80 dark:text-white/[0.07]" />
              <span
                className={`relative rounded-md transition-colors ${active ? 'bg-ink-950 dark:bg-white' : 'bg-mint-400/85 dark:bg-mint-500/70'}`}
                style={{ height: `${height}%` }}
              />
              {active && (
                // Just above the filled part, kept inside the chart for the tall days.
                <div
                  className={`pointer-events-none absolute z-10 w-max min-w-[9.5rem] animate-fade-in rounded-lg bg-[#1a1a1a] p-3 text-xs text-white shadow-lift ring-1 ring-white/10 ${i > days.length / 2 ? 'right-0' : 'left-0'}`}
                  style={{ bottom: `calc(${Math.min(height, 40)}% + 10px)` }}
                >
                  <div className="font-semibold">{t('dashboard.changes', { count: d.total })}</div>
                  <div className="mb-1.5 text-[11px] capitalize text-ink-400">{d.date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short' })}</div>
                  {KINDS.filter((k) => d.counts[k]).map((k) => (
                    <div key={k} className="flex items-center gap-2 py-0.5">
                      <span className={`h-2 w-2 rounded-full ${KIND_DOT[k]}`} />
                      <span className="flex-1 text-ink-300">{t(`dashboard.kind.${k}`)}</span>
                      <span className="font-semibold tabular-nums">{d.counts[k]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {days.map((d, i) => (
          <span key={i} className={`flex-1 text-center text-[11px] tabular-nums ${i === shown ? 'font-semibold text-ink-950 dark:text-white' : 'text-ink-400'}`}>
            {d.date.getDate()}
          </span>
        ))}
      </div>
    </div>
  )
}

/** The share of each kind of change as a ring, with the total in the middle. */
function KindsDonut({ items }: { items: { action: string }[] }) {
  const t = useT()
  const counts = useMemo(() => {
    const c: Record<Kind, number> = { Create: 0, Update: 0, Delete: 0, Other: 0 }
    for (const a of items) c[kindOf(a.action)]++
    return c
  }, [items])
  const total = items.length
  if (!total) return <p className="grid h-56 place-items-center text-sm text-ink-400">{t('dashboard.noActivity')}</p>
  const r = 46
  const circumference = 2 * Math.PI * r
  const gap = KINDS.filter((k) => counts[k]).length > 1 ? 6 : 0
  let offset = 0
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" strokeWidth="14" className="stroke-ink-100 dark:stroke-white/10" />
          {KINDS.filter((k) => counts[k]).map((k) => {
            const len = (counts[k] / total) * circumference
            const dash = `${Math.max(0, len - gap)} ${circumference}`
            const el = <circle key={k} cx="60" cy="60" r={r} fill="none" stroke={KIND_STROKE[k]} strokeWidth="14" strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={-offset} />
            offset += len
            return el
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-2xl font-semibold tabular-nums text-ink-950 dark:text-white">{total}</div>
            <div className="text-[11px] text-ink-400">{t('dashboard.entries')}</div>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {KINDS.filter((k) => counts[k] || k !== 'Other').map((k) => (
          <li key={k} className="flex items-center gap-2.5 text-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${KIND_DOT[k]}`} />
            <span className="flex-1 text-ink-600 dark:text-ink-300">{t(`dashboard.kind.${k}`)}</span>
            <span className="tabular-nums text-ink-400">{counts[k]}</span>
            <span className="chip chip-flat w-12 justify-center">{Math.round((counts[k] / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Service({ name, ok, ms, detail }: { name: string; ok: boolean; ms?: number; detail?: string }) {
  const t = useT()
  return (
    <li className="flex items-center gap-3 rounded-lg bg-[#f7f7f7] p-3 dark:bg-white/[0.03]">
      <span className={`grid h-9 w-9 place-items-center rounded-full ${ok ? 'bg-mint-50 dark:bg-mint-500/15' : 'bg-rose-50 dark:bg-rose-500/15'}`}>
        <span className={`h-2.5 w-2.5 rounded-full ${ok ? 'bg-mint-500' : 'bg-rose-500'}`} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-ink-950 dark:text-white">{name}</div>
        <div className={`text-xs ${ok ? 'text-mint-600' : 'text-rose-600'}`}>{ok ? t('dashboard.healthy') : t('dashboard.down')}</div>
      </div>
      <span className="font-mono text-xs text-slate-500">{ms !== undefined ? `${ms} ms` : detail}</span>
    </li>
  )
}

const Fact = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="min-w-0">
    <dt className="text-xs text-slate-400">{label}</dt>
    <dd className="mt-0.5 truncate font-medium text-ink-950 dark:text-white">{value}</dd>
  </div>
)

/** Tiles for the pages the user may open (the menu, minus this page). */
function QuickLinks({ wide = false }: { wide?: boolean }) {
  const t = useT()
  const items = useMenu()
    .flatMap((g) => g.items)
    .filter((n) => n.path !== '/')
    .slice(0, wide ? 8 : 4)
  return (
    <Panel title={t('dashboard.quickLinks')}>
      <div className={`grid gap-3 ${wide ? 'sm:grid-cols-2 lg:grid-cols-4' : ''}`}>
        {items.map((n) => (
          <Link key={n.path} to={n.path} className="group flex items-center gap-3 rounded-lg bg-[#f7f7f7] p-3 transition-colors hover:bg-ink-950/[0.06] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-950 text-mint-400 ring-1 ring-inset ring-white/10 transition-colors group-hover:bg-gradient-to-br group-hover:from-mint-300 group-hover:to-mint-600 group-hover:text-ink-950">
              <n.icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink-950 dark:text-white">{t(n.label)}</span>
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{t(describe(n))}</span>
            </span>
          </Link>
        ))}
      </div>
    </Panel>
  )
}
