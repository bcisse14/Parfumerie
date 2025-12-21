import { authFetch } from '../utils/authFetch'

export type PerfumeNote = {
  name: string
  percentage: number
}

export type Perfume = {
  id: string
  name: string
  brand: string
  description: string | null
  priceCents: number
  salePriceCents?: number | null
  discountPercent?: number | null
  effectivePriceCents?: number
  stockQuantity: number
  imageUrls: string[]
  scentFamily: string | null
  gender: string | null
  topNotes: PerfumeNote[]
  heartNotes: PerfumeNote[]
  baseNotes: PerfumeNote[]
  teneur: number | null
  isOnSale: boolean
}

export type PerfumeFilters = {
  search?: string
  gender?: string
  scentFamily?: string
  minPrice?: number
  maxPrice?: number
  notes?: string[]
  isOnSale?: boolean
}

export type ListPerfumesInput = {
  apiBaseUrl: string
  token?: string | null
  filters?: PerfumeFilters
}

export type CreatePerfumeInput = {
  apiBaseUrl: string
  token: string
  name: string
  brand: string
  description: string | null
  priceCents: number
  stockQuantity: number
  imageUrls?: string[]
  scentFamily?: string | null
  gender?: string | null
  topNotes?: PerfumeNote[]
  heartNotes?: PerfumeNote[]
  baseNotes?: PerfumeNote[]
  teneur?: number | null
  salePriceCents?: number | null
  discountPercent?: number | null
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

function isPerfume(value: unknown): value is Perfume {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.brand === 'string' &&
    (typeof v.description === 'string' || v.description === null) &&
    typeof v.priceCents === 'number' &&
    (typeof v.salePriceCents === 'number' || v.salePriceCents === null || v.salePriceCents === undefined) &&
    (typeof v.discountPercent === 'number' || v.discountPercent === null || v.discountPercent === undefined) &&
    (typeof v.effectivePriceCents === 'number' || v.effectivePriceCents === undefined) &&
    typeof v.stockQuantity === 'number' &&
    Array.isArray(v.imageUrls) &&
    (typeof v.scentFamily === 'string' || v.scentFamily === null) &&
    (typeof v.gender === 'string' || v.gender === null) &&
    Array.isArray(v.topNotes) &&
    Array.isArray(v.heartNotes) &&
    Array.isArray(v.baseNotes) &&
    (typeof v.teneur === 'number' || v.teneur === null) &&
    typeof v.isOnSale === 'boolean'
  )
}

export async function listPerfumes(input: ListPerfumesInput): Promise<Perfume[]> {
  const headers: Record<string, string> = {
    accept: 'application/json',
  }

  if (input.token) {
    headers.authorization = `Bearer ${input.token}`
  }

  const params = new URLSearchParams()
  if (input.filters) {
    if (input.filters.search) params.set('search', input.filters.search)
    if (input.filters.gender) params.set('gender', input.filters.gender)
    if (input.filters.scentFamily) params.set('scentFamily', input.filters.scentFamily)
    if (input.filters.minPrice !== undefined) params.set('minPrice', input.filters.minPrice.toString())
    if (input.filters.maxPrice !== undefined) params.set('maxPrice', input.filters.maxPrice.toString())
    if (input.filters.notes && input.filters.notes.length > 0) {
      params.set('notes', input.filters.notes.join(','))
    }
    if (input.filters.isOnSale !== undefined) {
      params.set('isOnSale', input.filters.isOnSale ? '1' : '0')
    }
  }

  const queryString = params.toString()
  const url = queryString ? `${input.apiBaseUrl}/api/perfumes?${queryString}` : `${input.apiBaseUrl}/api/perfumes`

  const response = await fetch(url, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`List perfumes failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isPerfume)) {
    throw new Error('List perfumes failed: invalid API response')
  }

  return data
}

export async function createPerfume(input: CreatePerfumeInput): Promise<Perfume> {
  const response = await authFetch(`${input.apiBaseUrl}/api/perfumes`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      authorization: `Bearer ${input.token}`,
    },
    body: JSON.stringify({
      name: input.name,
      brand: input.brand,
      description: input.description,
      priceCents: input.priceCents,
      salePriceCents: input.salePriceCents ?? null,
      discountPercent: input.discountPercent ?? null,
      stockQuantity: input.stockQuantity,
      imageUrls: input.imageUrls || [],
      scentFamily: input.scentFamily || null,
      gender: input.gender || null,
      topNotes: input.topNotes || [],
      heartNotes: input.heartNotes || [],
      baseNotes: input.baseNotes || [],
      teneur: input.teneur ?? null,
    }),
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Create perfume failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isPerfume(data)) {
    throw new Error('Create perfume failed: invalid API response')
  }

  return data
}

export type UpdatePerfumeInput = CreatePerfumeInput & { id: string }

export async function updatePerfume(input: UpdatePerfumeInput): Promise<void> {
  const response = await authFetch(`${input.apiBaseUrl}/api/perfumes/${input.id}`, {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      authorization: `Bearer ${input.token}`,
    },
    body: JSON.stringify({
      name: input.name,
      brand: input.brand,
      description: input.description,
      priceCents: input.priceCents,
      salePriceCents: input.salePriceCents ?? null,
      discountPercent: input.discountPercent ?? null,
      stockQuantity: input.stockQuantity,
      imageUrls: input.imageUrls || [],
      scentFamily: input.scentFamily || null,
      gender: input.gender || null,
      topNotes: input.topNotes || [],
      heartNotes: input.heartNotes || [],
      baseNotes: input.baseNotes || [],
      teneur: input.teneur ?? null,
    }),
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Update perfume failed (${response.status}): ${msg}`)
  }
}

export async function deletePerfume(
  apiBaseUrl: string,
  token: string,
  id: string,
): Promise<void> {
  const response = await authFetch(`${apiBaseUrl}/api/perfumes/${id}`, {
    method: 'DELETE',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Delete perfume failed (${response.status}): ${msg}`)
  }
}
