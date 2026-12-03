import type { SortField } from './SortField'

export interface PatientQuery {
  page?: number
  page_size?: number
  search?: string
  status?: string
  blood_type?: string
  condition?: string
  min_age?: string
  max_age?: string
  sort_by?: SortField
  order?: 'asc' | 'desc'
}
