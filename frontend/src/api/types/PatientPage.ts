import type { Patient } from './Patient'

export interface PatientPage {
  items: Patient[]
  total: number
  page: number
  page_size: number
  pages: number
}
