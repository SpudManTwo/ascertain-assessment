import { usePatientStats, usePatients } from '../../hooks/queries'

export function useDashboard() {
  const stats = usePatientStats()
  const recent = usePatients({ page_size: 5, sort_by: 'last_visit', order: 'desc' })

  return { stats, recent }
}
