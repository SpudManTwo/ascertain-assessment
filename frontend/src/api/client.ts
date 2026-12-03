export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export class NetworkError extends Error {
  constructor() {
    super('Unable to reach the server. Check your connection and try again.')
  }
}

const BASE = import.meta.env.VITE_API_URL ?? '/api'

interface ValidationDetail {
  loc: (string | number)[]
  msg: string
}

function parseError(status: number, body: unknown): ApiError {
  const detail = (body as { detail?: unknown } | null)?.detail
  if (Array.isArray(detail)) {
    const fieldErrors: Record<string, string> = {}
    for (const d of detail as ValidationDetail[]) {
      const field = String(d.loc.filter((p) => p !== 'body')[0] ?? 'form')
      fieldErrors[field] ??= d.msg.replace(/^Value error, /, '')
    }
    return new ApiError(status, 'Please correct the highlighted fields.', fieldErrors)
  }
  if (typeof detail === 'string') return new ApiError(status, detail)
  return new ApiError(status, `Request failed (${status})`)
}

export async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; params?: Record<string, unknown> } = {},
): Promise<T> {
  const query = new URLSearchParams()
  for (const [k, v] of Object.entries(options.params ?? {})) {
    if (v !== undefined && v !== null && v !== '') query.set(k, String(v))
  }
  const qs = query.size ? `?${query}` : ''

  let res: Response
  try {
    res = await fetch(`${BASE}${path}${qs}`, {
      method: options.method ?? 'GET',
      headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new NetworkError()
  }

  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => null)
  if (!res.ok) throw parseError(res.status, body)
  return body as T
}

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong.'
}
