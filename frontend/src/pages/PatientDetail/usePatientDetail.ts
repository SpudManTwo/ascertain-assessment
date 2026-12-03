import { useCallback, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  useAddNote,
  useDeleteNote,
  useDeletePatient,
  useNotes,
  usePatient,
  useSummary,
} from '../../hooks/queries'

export function useNotesView({ id }: { id: number }) {
  const { data: notes, error, isLoading, refetch } = useNotes(id)
  const add = useAddNote(id)
  const del = useDeleteNote(id)
  const { mutate: deleteNote } = del
  const onDelete = useCallback((noteId: number) => deleteNote(noteId), [deleteNote])
  const [content, setContent] = useState('')
  const [when, setWhen] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    add.mutate(
      { content, timestamp: when ? new Date(when).toISOString() : undefined },
      {
        onSuccess: () => {
          setContent('')
          setWhen('')
        },
      },
    )
  }

  return {
    notes,
    error,
    isLoading,
    refetch,
    add,
    del,
    onDelete,
    content,
    setContent,
    when,
    setWhen,
    submit,
  }
}
export function useSummaryView({ id }: { id: number }) {
  const [enabled, setEnabled] = useState(false)
  const { data, error, isFetching, refetch } = useSummary(id, enabled)

  return { enabled, setEnabled, data, error, isFetching, refetch }
}
export function usePatientDetail() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const { data: p, error, isLoading, refetch } = usePatient(id)
  const del = useDeletePatient()

  const onDelete = () => {
    if (
      p &&
      window.confirm(`Delete ${p.first_name} ${p.last_name}? This also removes their notes.`)
    )
      del.mutate(p.id, { onSuccess: () => navigate('/patients/new') })
  }

  return { p, error, isLoading, refetch, del, onDelete }
}
