import type { PatientStats, PatientStatus } from '../../api/types'
import { C, R } from './constants'

const COLORS: Record<PatientStatus, string> = {
  active: '#16a34a',
  inactive: '#94a3b8',
  critical: '#dc2626',
  discharged: '#2563eb',
}

export default function StatusChartView({
  stats,
  segments,
}: {
  stats: PatientStats
  segments: { status: PatientStatus; count: number; length: number; offset: number }[]
}) {
  return (
    <div className="flex flex-wrap items-center gap-6" data-testid="status-chart">
      <svg
        viewBox="0 0 100 100"
        className="h-40 w-40 -rotate-90"
        role="img"
        aria-label={`Patients by status, ${stats.total} total`}
      >
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeWidth="14"
          stroke="#e2e8f0"
          className="dark:stroke-slate-800"
        />
        {segments.map((s) =>
          s.length > 0 ? (
            <circle
              key={s.status}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              strokeWidth="14"
              stroke={COLORS[s.status]}
              strokeDasharray={`${s.length} ${C - s.length}`}
              strokeDashoffset={-s.offset}
            />
          ) : null,
        )}
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          className="origin-center rotate-90 fill-current text-[16px] font-semibold"
        >
          {stats.total}
        </text>
      </svg>
      <ul className="space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.status} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: COLORS[s.status] }} />
            <span className="w-24 capitalize">{s.status}</span>
            <span className="font-medium">{s.count}</span>
            <span className="text-slate-500">
              ({stats.total ? Math.round((s.count / stats.total) * 100) : 0}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
