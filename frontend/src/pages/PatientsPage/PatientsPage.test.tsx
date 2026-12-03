import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PatientsPage from './index'
import { json, makePatient, mockFetch, renderWithProviders } from '../../test/utils'

const page = (
  items = [makePatient(), makePatient({ id: 2, first_name: 'John', status: 'critical' })],
) => json({ items, total: items.length, page: 1, page_size: 20, pages: 1 })

describe('PatientsPage', () => {
  it('renders patient rows with name, age, last visit and status', async () => {
    mockFetch(() => page())
    renderWithProviders(<PatientsPage />, '/patients')

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getAllByText('40 yrs')).toHaveLength(2)
    expect(screen.getByText('critical')).toBeInTheDocument()
    expect(screen.getByText(/2 patients/)).toBeInTheDocument()
  })

  it('debounces search and sends it to the API', async () => {
    const fetchMock = vi.fn<typeof fetch>(() => Promise.resolve(page()))
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(<PatientsPage />, '/patients')
    await screen.findByText('Jane Doe')

    await userEvent.type(screen.getByLabelText('Search patients'), 'jane')
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([u]) => String(u).includes('search=jane'))).toBe(true),
    )
    // Typed 4 characters but only one search request was made.
    expect(fetchMock.mock.calls.filter(([u]) => String(u).includes('search=')).length).toBe(1)
  })

  it('shows an empty state', async () => {
    mockFetch(() => page([]))
    renderWithProviders(<PatientsPage />, '/patients')
    expect(await screen.findByText(/No patients match/)).toBeInTheDocument()
  })

  it('shows a network error and recovers on retry', async () => {
    let fail = true
    vi.stubGlobal(
      'fetch',
      vi.fn(() => (fail ? Promise.reject(new TypeError('offline')) : Promise.resolve(page()))),
    )
    renderWithProviders(<PatientsPage />, '/patients')

    expect(await screen.findByRole('alert')).toHaveTextContent(/unable to reach the server/i)
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Jane Doe')).toBeInTheDocument()
  })
})
