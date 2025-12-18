export type LoginInput = {
  apiBaseUrl: string
  email: string
  password: string
}

export type LoginResult = {
  token: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const data: unknown = await response.json()
      if (typeof data === 'object' && data !== null) {
        const anyData = data as Record<string, unknown>
        const message = anyData.message
        if (typeof message === 'string' && message.trim() !== '') return message
        const detail = anyData.detail
        if (typeof detail === 'string' && detail.trim() !== '') return detail
      }
      return JSON.stringify(data)
    }

    const text = await response.text()
    return text || response.statusText
  } catch {
    return response.statusText
  }
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const response = await fetch(`${input.apiBaseUrl}/api/login`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({ email: input.email, password: input.password }),
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Login failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isRecord(data) || typeof data.token !== 'string') {
    throw new Error('Login failed: invalid API response')
  }

  return { token: data.token }
}
