import { authFetch } from '../utils/authFetch'

export type Me = {
  id: string
  email: string
  roles: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export async function getMe(apiBaseUrl: string, token: string): Promise<Me> {
  const res = await authFetch(`${apiBaseUrl}/api/me`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
    skipAuthRedirect: true,
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Get me failed (${res.status}): ${text || res.statusText}`)
  }

  const data: unknown = await res.json()
  if (!isRecord(data) || typeof data.id !== 'string' || typeof data.email !== 'string' || !Array.isArray(data.roles)) {
    throw new Error('Get me failed: invalid API response')
  }

  return {
    id: data.id,
    email: data.email,
    roles: data.roles.map(String),
  }
}
