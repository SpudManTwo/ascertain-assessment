import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { json, makePatient, mockFetch, renderWithProviders } from './test/utils'

function mockApi() {
  return mockFetch((url, init) => {
    if (url === '/api/patients/stats')
      return json({ total: 0, by_status: { active: 0, inactive: 0, critical: 0, discharged: 0 } })
    if (url === '/api/patients' || url.startsWith('/api/patients?'))
      return json({ items: [], total: 0, page: 1, page_size: 20, pages: 1 })
    if (url === '/api/patients/1/notes') return json([])
    if (url === '/api/patients/1' && init?.method === 'DELETE') return json(null, 204)
    if (url === '/api/patients/1') return json(makePatient())
    throw new Error(`Unexpected request: ${url}`)
  })
}

describe('application navigation', () => {
  it('opens the dashboard at the root', async () => {
    mockApi()
    renderWithProviders(<App />, '/')
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(await screen.findByTestId('status-chart')).toBeInTheDocument()
  })

  it('returns to the dashboard when a page is not found', async () => {
    mockApi()
    renderWithProviders(<App />, '/missing')
    await userEvent.click(await screen.findByRole('link', { name: 'Back to dashboard' }))
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(await screen.findByTestId('status-chart')).toBeInTheDocument()
  })

  it('returns to the patient list after deleting a patient', async () => {
    const fetchMock = mockApi()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderWithProviders(<App />, '/patients/1')
    expect(await screen.findByRole('heading', { name: /Jane Doe/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByRole('heading', { name: 'Patients' })).toBeInTheDocument()
    expect(await screen.findByText(/No patients match/)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/patients/1',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })
})
