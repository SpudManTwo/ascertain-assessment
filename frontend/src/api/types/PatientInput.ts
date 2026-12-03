import type { BloodType } from './BloodType'
import type { PatientStatus } from './PatientStatus'

export interface PatientInput {
  first_name: string
  last_name: string
  date_of_birth: string
  email: string
  phone: string
  address: string
  blood_type: BloodType
  allergies: string[]
  conditions: string[]
  status: PatientStatus
  last_visit: string | null
}
