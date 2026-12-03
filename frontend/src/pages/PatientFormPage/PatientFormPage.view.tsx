import { Link } from 'react-router-dom'
import { errorMessage } from '../../api/client'
import { BLOOD_TYPES } from '../../api/constants/bloodTypes'
import { STATUSES } from '../../api/constants/statuses'
import { ErrorBanner, Spinner } from '../../components/ui'
import { today } from './usePatientFormPage'
import type { usePatientFormPage } from './usePatientFormPage'

function Row({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>{label}</span>
      {children}
      {error && (
        <span role="alert" className="block text-xs font-normal text-red-600">
          {error}
        </span>
      )}
    </label>
  )
}

export default function View({
  id,
  existing,
  save,
  register,
  handleSubmit,
  errors,
  isSubmitting,
  onSubmit,
  generalError,
}: ReturnType<typeof usePatientFormPage>) {
  if (id !== undefined && existing.isLoading) return <Spinner />
  if (id !== undefined && existing.error)
    return <ErrorBanner message={errorMessage(existing.error)} onRetry={() => existing.refetch()} />

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">{id ? 'Edit patient' : 'New patient'}</h1>
      {generalError && <ErrorBanner message={generalError} />}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <section className="card space-y-4">
          <h2 className="font-semibold">Personal information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="First name" error={errors.first_name?.message}>
              <input className="input" {...register('first_name')} />
            </Row>
            <Row label="Last name" error={errors.last_name?.message}>
              <input className="input" {...register('last_name')} />
            </Row>
            <Row label="Date of birth" error={errors.date_of_birth?.message}>
              <input type="date" max={today()} className="input" {...register('date_of_birth')} />
            </Row>
            <Row label="Last visit" error={errors.last_visit?.message}>
              <input type="date" max={today()} className="input" {...register('last_visit')} />
            </Row>
            <Row label="Email" error={errors.email?.message}>
              <input type="email" className="input" {...register('email')} />
            </Row>
            <Row label="Phone" error={errors.phone?.message}>
              <input type="tel" className="input" {...register('phone')} />
            </Row>
          </div>
          <Row label="Address" error={errors.address?.message}>
            <input className="input" {...register('address')} />
          </Row>
        </section>

        <section className="card space-y-4">
          <h2 className="font-semibold">Medical information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Blood type" error={errors.blood_type?.message}>
              <select className="input" {...register('blood_type')}>
                <option value="">Select…</option>
                {BLOOD_TYPES.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Row>
            <Row label="Status" error={errors.status?.message}>
              <select className="input capitalize" {...register('status')}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Row>
            <Row label="Allergies (comma-separated)" error={errors.allergies?.message}>
              <input className="input" placeholder="Penicillin, Latex" {...register('allergies')} />
            </Row>
            <Row label="Conditions (comma-separated)" error={errors.conditions?.message}>
              <input
                className="input"
                placeholder="Asthma, Hypertension"
                {...register('conditions')}
              />
            </Row>
          </div>
        </section>

        <div className="flex justify-end gap-2">
          {id !== undefined && (
            <Link to={`/patients/${id}`} className="btn-secondary">
              Cancel
            </Link>
          )}
          <button className="btn-primary" disabled={isSubmitting || save.isPending}>
            {save.isPending ? 'Saving…' : id ? 'Save changes' : 'Create patient'}
          </button>
        </div>
      </form>
    </div>
  )
}
