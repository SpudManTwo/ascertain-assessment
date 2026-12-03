import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PatientFormPage from './index'
import { json, makePatient, mockFetch, renderWithProviders } from '../../test/utils'

async function fillValid() {
  const t = userEvent
  await t.type(screen.getByLabelText('First name'), 'Jane')
  await t.type(screen.getByLabelText('Last name'), 'Doe')
  await t.type(screen.getByLabelText('Date of birth'), '1985-04-12')
  await t.type(screen.getByLabelText('Email'), 'jane@example.com')
  await t.type(screen.getByLabelText('Phone'), '+1 555 123 4567')
  await t.selectOptions(screen.getByLabelText('Blood type'), 'O+')
  await t.type(screen.getByLabelText(/Allergies/), 'Latex, Penicillin')
}

describe('PatientFormPage', () => {
  it('validates required fields client-side without calling the API', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(<PatientFormPage />, '/patients/new')

    await userEvent.click(screen.getByRole('button', { name: 'Create patient' }))

    expect(await screen.findByText('First name is required')).toBeInTheDocument()
    expect(screen.getByText('Last name is required')).toBeInTheDocument()
    expect(screen.getByText('Date of birth is required')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid phone number (7–20 digits)')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('submits parsed values', async () => {
    let body: Record<string, unknown> = {}
    mockFetch((_url, init) => {
      body = JSON.parse(String(init?.body))
      return json(makePatient(), 201)
    })
    renderWithProviders(<PatientFormPage />, '/patients/new')
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: 'Create patient' }))

    await waitFor(() => expect(body.first_name).toBe('Jane'))
    expect(body.allergies).toEqual(['Latex', 'Penicillin'])
    expect(body.last_visit).toBeNull()
  })

  it('maps server validation errors onto fields', async () => {
    mockFetch(() =>
      json(
        {
          detail: [{ loc: ['body', 'phone'], msg: 'Value error, bad phone', type: 'value_error' }],
        },
        422,
      ),
    )
    renderWithProviders(<PatientFormPage />, '/patients/new')
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: 'Create patient' }))

    expect(await screen.findByText('bad phone')).toBeInTheDocument()
  })

  it('shows a duplicate email conflict on the email field', async () => {
    mockFetch(() => json({ detail: 'A patient with this email already exists' }, 409))
    renderWithProviders(<PatientFormPage />, '/patients/new')
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: 'Create patient' }))

    expect(await screen.findByText('A patient with this email already exists')).toBeInTheDocument()
  })

  it('shows a banner on network failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('offline'))),
    )
    renderWithProviders(<PatientFormPage />, '/patients/new')
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: 'Create patient' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/unable to reach the server/i)
  })
})
