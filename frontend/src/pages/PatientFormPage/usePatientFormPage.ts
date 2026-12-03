import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ApiError, errorMessage } from '../../api/client'
import { BLOOD_TYPES } from '../../api/constants/bloodTypes'
import { STATUSES } from '../../api/constants/statuses'
import type { PatientInput } from '../../api/types'
import { usePatient, useSavePatient } from '../../hooks/queries'

export const today = () => new Date().toISOString().slice(0, 10)

const schema = z.object({
  first_name: z.string().trim().min(1, 'First name is required').max(100),
  last_name: z.string().trim().min(1, 'Last name is required').max(100),
  date_of_birth: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((d) => d <= today(), 'Date of birth cannot be in the future'),
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()\-.]{7,20}$/, 'Enter a valid phone number (7–20 digits)'),
  address: z.string().max(500),
  blood_type: z.enum(BLOOD_TYPES, { message: 'Select a blood type' }),
  status: z.enum(STATUSES),
  last_visit: z.string().refine((d) => !d || d <= today(), 'Last visit cannot be in the future'),
  allergies: z.string(),
  conditions: z.string(),
})
type FormValues = z.infer<typeof schema>

const toList = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

const EMPTY: FormValues = {
  first_name: '',
  last_name: '',
  date_of_birth: '',
  email: '',
  phone: '',
  address: '',
  blood_type: '' as FormValues['blood_type'],
  status: 'active',
  last_visit: '',
  allergies: '',
  conditions: '',
}

export function usePatientFormPage() {
  const idParam = useParams().id
  const id = idParam ? Number(idParam) : undefined
  const navigate = useNavigate()
  const existing = usePatient(id ?? NaN)
  const save = useSavePatient(id)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY })

  useEffect(() => {
    const p = existing.data
    if (p)
      reset({
        ...p,
        address: p.address ?? '',
        last_visit: p.last_visit ?? '',
        allergies: p.allergies.join(', '),
        conditions: p.conditions.join(', '),
      })
  }, [existing.data, reset])

  const onSubmit = (v: FormValues) => {
    const body: PatientInput = {
      ...v,
      first_name: v.first_name.trim(),
      last_name: v.last_name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      last_visit: v.last_visit || null,
      allergies: toList(v.allergies),
      conditions: toList(v.conditions),
    }
    save.mutate(body, {
      onSuccess: (p) => navigate(`/patients/${p.id}`),
      onError: (err) => {
        if (err instanceof ApiError) {
          for (const [field, msg] of Object.entries(err.fieldErrors))
            if (field in EMPTY) setError(field as keyof FormValues, { message: msg })
          if (err.status === 409) setError('email', { message: err.message })
        }
      },
    })
  }

  const err = save.error
  // Field-level server errors (409/422) are shown inline; anything else gets a banner.
  const generalError = !err
    ? null
    : err instanceof ApiError && err.status === 409
      ? null
      : errorMessage(err)

  return {
    id,
    existing,
    save,
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    generalError,
  }
}
