import { memo } from 'react'
import { Link } from 'react-router-dom'
import { Activity, AlertTriangle, Users } from 'lucide-react'
import { errorMessage } from '../../api/client'
import StatusChart from '../../components/StatusChart'
import { ErrorBanner, Spinner, StatusBadge } from '../../components/ui'
import { fmtDate } from '../../lib'
import type { useDashboard } from './useDashboard'

const Stat = memo(function Stat({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value?: number
  icon: typeof Users
  tone: string
}) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`rounded-lg p-3 ${tone}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-semibold">{value ?? '–'}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  )
})

export default function View({ stats, recent }: ReturnType<typeof useDashboard>) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {stats.error && (
        <ErrorBanner message={errorMessage(stats.error)} onRetry={() => stats.refetch()} />
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Total patients"
          value={stats.data?.total}
          icon={Users}
          tone="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
        />
        <Stat
          label="Active"
          value={stats.data?.by_status.active}
          icon={Activity}
          tone="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
        />
        <Stat
          label="Critical"
          value={stats.data?.by_status.critical}
          icon={AlertTriangle}
          tone="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-semibold">Patients by status</h2>
          {stats.data ? <StatusChart stats={stats.data} /> : <Spinner />}
        </section>

        <section className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent visits</h2>
            <Link to="/patients" className="text-sm text-blue-600">
              View all
            </Link>
          </div>
          {recent.isLoading ? (
            <Spinner />
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {recent.data?.items.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/patients/${p.id}`}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <span className="font-medium">
                      {p.first_name} {p.last_name}
                    </span>
                    <span className="flex items-center gap-3 text-sm text-slate-500">
                      {fmtDate(p.last_visit)} <StatusBadge status={p.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
