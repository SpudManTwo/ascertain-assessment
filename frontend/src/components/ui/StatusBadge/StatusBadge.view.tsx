import clsx from 'clsx'
import type { PatientStatus } from '../../../api/types'

const colors: Record<PatientStatus, string> = {
  active: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
  inactive: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
  discharged: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
}

export default function StatusBadgeView({ status }: { status: PatientStatus }) {
  return (
    <span
      className={clsx('rounded-full px-2 py-0.5 text-xs font-medium capitalize', colors[status])}
    >
      {status}
    </span>
  )
}
