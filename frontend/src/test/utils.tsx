import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import type { Patient } from '../api/types'

export function renderWithProviders(element: ReactElement, path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/patients/new" element={element} />
          <Route path="/patients/:id/edit" element={element} />
          <Route path="/patients/:id" element={<div>Patient details</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function mockFetch(handler: (url: string, init?: RequestInit) => Response) {
  const mock = vi.fn((url: string, init?: RequestInit) => Promise.resolve(handler(url, init)))
  vi.stubGlobal('fetch', mock)
  return mock
}

export function makePatient(): Patient {
  return {
    id: 1,
    first_name: 'Jane',
    last_name: 'Doe',
    date_of_birth: '1985-04-12',
    email: 'jane@example.com',
    phone: '+1 555 123 4567',
    address: '',
    blood_type: 'O+',
    allergies: ['Latex', 'Penicillin'],
    conditions: [],
    status: 'active',
    last_visit: null,
    age: 40,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  }
}
