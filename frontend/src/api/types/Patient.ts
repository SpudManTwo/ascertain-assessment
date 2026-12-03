import type { PatientInput } from './PatientInput'

export interface Patient extends PatientInput {
  id: number
  age: number
  created_at: string
  updated_at: string
}
