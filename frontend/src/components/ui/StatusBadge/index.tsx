import type { PatientStatus } from '../../../api/types'
import StatusBadgeView from './StatusBadge.view'

export function StatusBadge({ status }: { status: PatientStatus }) {
  return <StatusBadgeView status={status} />
}
