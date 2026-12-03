import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { json, makePatient, mockFetch } from './test/utils'

function renderApp(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('application navigation', () => {
  it('opens the implemented patient form at the root', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'New patient' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /patient 1/i })).not.toBeInTheDocument()
  })

  it('offers the patient form when a page is not found', async () => {
    renderApp('/missing')
    await userEvent.click(await screen.findByRole('link', { name: 'Create a patient' }))
    expect(await screen.findByRole('heading', { name: 'New patient' })).toBeInTheDocument()
  })

  it('returns to the patient form after deleting a patient', async () => {
    const fetchMock = mockFetch((url, init) => {
      if (init?.method === 'DELETE') return new Response(null, { status: 204 })
      if (url.endsWith('/notes')) return json([])
      return json(makePatient())
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderApp('/patients/1')
    expect(await screen.findByRole('heading', { name: /Jane Doe/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByRole('heading', { name: 'New patient' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/patients/1', expect.objectContaining({ method: 'DELETE' }))
  })
})
