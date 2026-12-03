import { request } from './client'
import type {
  Note,
  PatientStats,
  Patient,
  PatientInput,
  PatientPage,
  PatientQuery,
  PatientSummary,
} from './types'

export const api = {
  listPatients: (q: PatientQuery) => request<PatientPage>('/patients', { params: { ...q } }),
  getPatient: (id: number) => request<Patient>(`/patients/${id}`),
  createPatient: (body: PatientInput) => request<Patient>('/patients', { method: 'POST', body }),
  updatePatient: (id: number, body: PatientInput) =>
    request<Patient>(`/patients/${id}`, { method: 'PUT', body }),
  deletePatient: (id: number) => request<void>(`/patients/${id}`, { method: 'DELETE' }),
  listNotes: (id: number) => request<Note[]>(`/patients/${id}/notes`),
  addNote: (id: number, content: string, timestamp?: string) =>
    request<Note>(`/patients/${id}/notes`, { method: 'POST', body: { content, timestamp } }),
  deleteNote: (id: number, noteId: number) =>
    request<void>(`/patients/${id}/notes/${noteId}`, { method: 'DELETE' }),
  getSummary: (id: number) => request<PatientSummary>(`/patients/${id}/summary`),
  getStats: () => request<PatientStats>('/patients/stats'),
}
