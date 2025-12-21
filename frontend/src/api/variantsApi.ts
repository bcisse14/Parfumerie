import { authFetch } from '../utils/authFetch'

export type PerfumeVariant = {
  id: string
  perfumeId: string
  volumeMl: number
  priceCents: number
  salePriceCents?: number | null
  discountPercent?: number | null
  effectivePriceCents?: number
  isOnSale?: boolean
  stockQuantity: number
}

export type CreateVariantInput = {
  apiBaseUrl: string
  token: string
  perfumeId: string
  volumeMl: number
  priceCents: number
  salePriceCents?: number | null
  discountPercent?: number | null
  stockQuantity: number
}

export type UpdateVariantInput = {
  apiBaseUrl: string
  token: string
  perfumeId: string
  variantId: string
  volumeMl: number
  priceCents: number
  salePriceCents?: number | null
  discountPercent?: number | null
  stockQuantity: number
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

export async function listVariants(
  apiBaseUrl: string,
  perfumeId: string,
  token?: string | null
): Promise<PerfumeVariant[]> {
  const headers: Record<string, string> = {
    accept: 'application/json',
  }

  if (token) {
    headers.authorization = `Bearer ${token}`
  }

  const response = await fetch(`${apiBaseUrl}/api/perfumes/${perfumeId}/variants`, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`List variants failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('List variants failed: invalid API response')
  }

  return data as PerfumeVariant[]
}

export async function createVariant(input: CreateVariantInput): Promise<PerfumeVariant> {
  const response = await authFetch(`${input.apiBaseUrl}/api/perfumes/${input.perfumeId}/variants`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      authorization: `Bearer ${input.token}`,
    },
    body: JSON.stringify({
      volumeMl: input.volumeMl,
      priceCents: input.priceCents,
      salePriceCents: input.salePriceCents ?? null,
      discountPercent: input.discountPercent ?? null,
      stockQuantity: input.stockQuantity,
    }),
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Create variant failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  return data as PerfumeVariant
}

export async function updateVariant(input: UpdateVariantInput): Promise<void> {
  const response = await authFetch(
    `${input.apiBaseUrl}/api/perfumes/${input.perfumeId}/variants/${input.variantId}`,
    {
      method: 'PUT',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        authorization: `Bearer ${input.token}`,
      },
      body: JSON.stringify({
        volumeMl: input.volumeMl,
        priceCents: input.priceCents,
        salePriceCents: input.salePriceCents ?? null,
        discountPercent: input.discountPercent ?? null,
        stockQuantity: input.stockQuantity,
      }),
    }
  )

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Update variant failed (${response.status}): ${msg}`)
  }
}

export async function deleteVariant(
  apiBaseUrl: string,
  token: string,
  perfumeId: string,
  variantId: string
): Promise<void> {
  const response = await authFetch(`${apiBaseUrl}/api/perfumes/${perfumeId}/variants/${variantId}`, {
    method: 'DELETE',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Delete variant failed (${response.status}): ${msg}`)
  }
}
