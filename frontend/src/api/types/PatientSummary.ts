export interface PatientSummary {
  patient_id: number
  name: string
  age: number
  blood_type: string
  status: string
  conditions: string[]
  allergies: string[]
  note_count: number
  narrative: string
  summary: string
}
