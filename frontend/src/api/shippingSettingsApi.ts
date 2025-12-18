export type ShippingSettings = {
  policy: 'fixed' | 'free_above_threshold'
  fixedFeeCents: number
  freeShippingAboveCents: number
}

export type GetShippingSettingsInput = {
  apiBaseUrl: string
  token?: string | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const data: unknown = await response.json()
      if (isRecord(data)) {
        const message = data.message
        if (typeof message === 'string' && message.trim() !== '') return message
        const detail = data.detail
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

function isShippingSettings(value: unknown): value is ShippingSettings {
  if (!isRecord(value)) return false
  const policy = value.policy
  return (
    (policy === 'fixed' || policy === 'free_above_threshold') &&
    typeof value.fixedFeeCents === 'number' &&
    typeof value.freeShippingAboveCents === 'number'
  )
}

export async function getShippingSettings(input: GetShippingSettingsInput): Promise<ShippingSettings> {
  const headers: Record<string, string> = {
    accept: 'application/json',
  }

  if (input.token) {
    headers.authorization = `Bearer ${input.token}`
  }

  const response = await fetch(`${input.apiBaseUrl}/api/shipping/settings`, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Get shipping settings failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isShippingSettings(data)) {
    throw new Error('Get shipping settings failed: invalid API response')
  }

  return data
}
