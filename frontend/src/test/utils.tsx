import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import type { Patient } from '../api/types'

export function renderWithProviders(ui: ReactElement, route = '/') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}

export const json = (body: unknown, status = 200) =>
  new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

export const makePatient = (over: Partial<Patient> = {}): Patient => ({
  id: 1,
  first_name: 'Jane',
  last_name: 'Doe',
  date_of_birth: '1985-04-12',
  email: 'jane@example.com',
  phone: '+1 555 123 4567',
  address: '1 Main St',
  blood_type: 'O+',
  allergies: [],
  conditions: [],
  status: 'active',
  last_visit: '2024-01-15',
  age: 40,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...over,
})

export const mockFetch = (
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
) => {
  const fetchSpy = vi.fn((url: string, init?: RequestInit) =>
    Promise.resolve(handler(String(url), init)),
  )
  vi.stubGlobal('fetch', fetchSpy)
  return fetchSpy
}
