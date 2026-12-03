import type { PatientStatus } from './PatientStatus'

export interface PatientStats {
  total: number
  by_status: Record<PatientStatus, number>
}
