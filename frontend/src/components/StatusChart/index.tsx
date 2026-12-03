import { memo, useMemo } from 'react'
import type { PatientStats, PatientStatus } from '../../api/types'
import { STATUSES } from '../../api/constants/statuses'
import StatusChartView from './StatusChart.view'
import { C } from './constants'

function StatusChart({ stats }: { stats: PatientStats }) {
  const segments = useMemo(
    () =>
      STATUSES.reduce<{ status: PatientStatus; count: number; length: number; offset: number }[]>(
        (acc, status) => {
          const count = stats.by_status[status] ?? 0
          const length = stats.total ? (count / stats.total) * C : 0
          const prev = acc[acc.length - 1]
          acc.push({ status, count, length, offset: prev ? prev.offset + prev.length : 0 })
          return acc
        },
        [],
      ),
    [stats],
  )

  return <StatusChartView stats={stats} segments={segments} />
}

export default memo(StatusChart)
