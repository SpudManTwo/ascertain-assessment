import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/patients'
import type { PatientInput, PatientQuery } from '../api/types'

export const keys = {
  patients: ['patients'] as const,
  list: (q: PatientQuery) => ['patients', 'list', q] as const,
  patient: (id: number) => ['patients', id] as const,
  notes: (id: number) => ['patients', id, 'notes'] as const,
  summary: (id: number) => ['patients', id, 'summary'] as const,
}

export const usePatients = (q: PatientQuery) =>
  useQuery({
    queryKey: keys.list(q),
    queryFn: () => api.listPatients(q),
    placeholderData: keepPreviousData,
  })

export const usePatientStats = () =>
  useQuery({ queryKey: ['patients', 'stats'], queryFn: api.getStats })

export const usePatient = (id: number) =>
  useQuery({
    queryKey: keys.patient(id),
    queryFn: () => api.getPatient(id),
    enabled: Number.isFinite(id),
  })

export const useNotes = (id: number) =>
  useQuery({ queryKey: keys.notes(id), queryFn: () => api.listNotes(id) })

export const useSummary = (id: number, enabled: boolean) =>
  useQuery({ queryKey: keys.summary(id), queryFn: () => api.getSummary(id), enabled })

export function useSavePatient(id?: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: PatientInput) =>
      id ? api.updatePatient(id, body) : api.createPatient(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.patients }),
  })
}

export function useDeletePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deletePatient(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.patients }),
  })
}

export function useAddNote(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ content, timestamp }: { content: string; timestamp?: string }) =>
      api.addNote(id, content, timestamp),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.notes(id) })
      qc.invalidateQueries({ queryKey: keys.summary(id) })
    },
  })
}

export function useDeleteNote(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (noteId: number) => api.deleteNote(id, noteId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.notes(id) })
      qc.invalidateQueries({ queryKey: keys.summary(id) })
    },
  })
}
