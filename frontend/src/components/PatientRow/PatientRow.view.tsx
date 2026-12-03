import { Link } from 'react-router-dom'
import type { Patient } from '../../api/types'
import { fmtDate } from '../../lib'
import { StatusBadge } from '../ui'
import { GRID_COLS, ROW_HEIGHT } from './constants'

// Memoized so rows only re-render when their own patient object changes.
export default function PatientRowView({ patient: p }: { patient: Patient }) {
  return (
    <Link
      to={`/patients/${p.id}`}
      style={{ height: ROW_HEIGHT }}
      className={`grid grid-cols-2 content-center items-center gap-x-3 px-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 ${GRID_COLS}`}
    >
      <div className="min-w-0">
        <p className="truncate font-medium">
          {p.first_name} {p.last_name}
        </p>
        <p className="truncate text-xs text-slate-500">{p.email}</p>
      </div>
      <div className="justify-self-end sm:order-4 sm:justify-self-auto">
        <StatusBadge status={p.status} />
      </div>
      <span className="text-sm text-slate-600 sm:order-2 dark:text-slate-300">{p.age} yrs</span>
      <span className="justify-self-end text-sm text-slate-600 sm:order-3 sm:justify-self-auto dark:text-slate-300">
        {fmtDate(p.last_visit)}
      </span>
    </Link>
  )
}
