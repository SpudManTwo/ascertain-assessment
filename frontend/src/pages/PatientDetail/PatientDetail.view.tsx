import { memo, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileText, Pencil, Trash2 } from 'lucide-react'
import { ApiError, errorMessage } from '../../api/client'
import type { Note } from '../../api/types'
import { ErrorBanner, Spinner, StatusBadge } from '../../components/ui'
import { fmtDate } from '../../lib'
import type { useNotesView, useSummaryView, usePatientDetail } from './usePatientDetail'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm">{children}</dd>
    </div>
  )
}

function Tags({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <span className="text-slate-400">{empty}</span>
  return (
    <span className="flex flex-wrap gap-1">
      {items.map((i) => (
        <span key={i} className="rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">
          {i}
        </span>
      ))}
    </span>
  )
}

function NoteItem({
  note: n,
  disabled,
  onDelete,
}: {
  note: Note
  disabled: boolean
  onDelete: (id: number) => void
}) {
  return (
    <li className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
        <time dateTime={n.timestamp}>
          {new Date(n.timestamp).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </time>
        <button
          className="text-red-600 hover:text-red-700 disabled:opacity-50"
          aria-label="Delete note"
          disabled={disabled}
          onClick={() => window.confirm('Delete this note?') && onDelete(n.id)}
        >
          <Trash2 size={15} />
        </button>
      </div>
      <p className="text-sm whitespace-pre-wrap">{n.content}</p>
    </li>
  )
}
const MemoNoteItem = memo(NoteItem)

function fieldOrMessage(err: unknown) {
  if (err instanceof ApiError && Object.keys(err.fieldErrors).length)
    return Object.values(err.fieldErrors).join('. ')
  return errorMessage(err)
}

export function NotesView({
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
}: ReturnType<typeof useNotesView>) {
  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Clinical notes</h2>
      <form onSubmit={submit} className="space-y-2">
        <textarea
          className="input min-h-24"
          placeholder="Add a clinical note…"
          aria-label="Note text"
          maxLength={5000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="datetime-local"
            className="input w-auto"
            aria-label="Note date and time (defaults to now)"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
          />
          <button className="btn-primary ml-auto" disabled={add.isPending || !content.trim()}>
            {add.isPending ? 'Adding…' : 'Add note'}
          </button>
        </div>
        {add.error && <ErrorBanner message={fieldOrMessage(add.error)} />}
      </form>

      {error ? (
        <ErrorBanner message={errorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Spinner />
      ) : notes?.length === 0 ? (
        <p className="text-sm text-slate-500">No notes yet.</p>
      ) : (
        <ul className="space-y-3">
          {notes?.map((n) => (
            <MemoNoteItem key={n.id} note={n} disabled={del.isPending} onDelete={onDelete} />
          ))}
        </ul>
      )}
      {del.error && <ErrorBanner message={errorMessage(del.error)} />}
    </section>
  )
}
export function SummaryView({
  enabled,
  setEnabled,
  data,
  error,
  isFetching,
  refetch,
}: ReturnType<typeof useSummaryView>) {
  return (
    <section className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Summary</h2>
        <button
          className="btn-secondary"
          disabled={isFetching}
          onClick={() => (enabled ? refetch() : setEnabled(true))}
        >
          <FileText size={16} /> {data ? 'Regenerate' : 'Generate summary'}
        </button>
      </div>
      {error && <ErrorBanner message={errorMessage(error)} onRetry={() => refetch()} />}
      {isFetching && !data && <Spinner label="Generating…" />}
      {data && (
        <div className="space-y-3 text-sm">
          <p>
            <strong>{data.name}</strong>, {data.age} years old, blood type {data.blood_type}.
          </p>
          <p className="leading-relaxed">{data.narrative}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Conditions">
              <Tags items={data.conditions} empty="None recorded" />
            </Field>
            <Field label="Allergies">
              <Tags items={data.allergies} empty="No known allergies" />
            </Field>
          </div>
        </div>
      )}
    </section>
  )
}
export function PatientDetailView({
  p,
  error,
  isLoading,
  refetch,
  del,
  onDelete,
  Notes,
  Summary,
}: ReturnType<typeof usePatientDetail> & {
  Notes: ComponentType<{ id: number }>
  Summary: ComponentType<{ id: number }>
}) {
  if (isLoading) return <Spinner />
  if (error || !p) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <div className="space-y-3">
        <Link to="/patients/new" className="btn-secondary">
          <ArrowLeft size={16} /> New patient
        </Link>
        <ErrorBanner
          message={notFound ? 'Patient not found.' : errorMessage(error)}
          onRetry={notFound ? undefined : () => refetch()}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Link to="/patients/new" className="inline-flex items-center gap-1 text-sm text-blue-600">
        <ArrowLeft size={14} /> New patient
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-3 text-2xl font-semibold">
          {p.first_name} {p.last_name} <StatusBadge status={p.status} />
        </h1>
        <div className="flex gap-2">
          <Link to={`/patients/${p.id}/edit`} className="btn-secondary">
            <Pencil size={16} /> Edit
          </Link>
          <button className="btn-danger" onClick={onDelete} disabled={del.isPending}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>
      {del.error && <ErrorBanner message={errorMessage(del.error)} />}

      <section className="card">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Field label="Age">{p.age}</Field>
          <Field label="Date of birth">{fmtDate(p.date_of_birth)}</Field>
          <Field label="Blood type">{p.blood_type}</Field>
          <Field label="Last visit">{fmtDate(p.last_visit)}</Field>
          <Field label="Email">{p.email}</Field>
          <Field label="Phone">{p.phone}</Field>
          <div className="col-span-2">
            <Field label="Address">{p.address || '—'}</Field>
          </div>
          <div className="col-span-2">
            <Field label="Conditions">
              <Tags items={p.conditions} empty="None recorded" />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Allergies">
              <Tags items={p.allergies} empty="No known allergies" />
            </Field>
          </div>
        </dl>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Notes id={p.id} />
        <Summary id={p.id} />
      </div>
    </div>
  )
}
