import { authFetch } from '../utils/authFetch'
import { authStore } from './authStore'

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type OrderItem = {
  perfumeId: string
  variantId: string | null
  brand: string
  name: string
  volumeMl: number | null
  unitPriceCents: number
  quantity: number
  lineTotalCents: number
}

export type ShippingAddress = {
  line1: string
  line2?: string | null
  postalCode: string
  city: string
  country: string
}

export type Order = {
  id: string
  status: OrderStatus
  customerEmail: string
  customerName: string
  customerPhone: string | null
  shippingAddress: ShippingAddress
  items: OrderItem[]
  subtotalCents: number
  shippingCents: number
  totalCents: number
  trackingNumber: string | null
  stripeCheckoutSessionId?: string | null
  stripePaymentIntentId?: string | null
  paidAt?: string | null
  createdAt: string
  updatedAt: string
}

type CreateOrderPayload = {
  customer: {
    email: string
    name: string
    phone?: string | null
  }
  shippingAddress: ShippingAddress
  items: Array<{ perfumeId: string; variantId?: string | null; quantity: number }>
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

export async function createOrder(apiBaseUrl: string, payload: CreateOrderPayload): Promise<{ id: string }> {
  const token = authStore.get()
  const response = await authFetch(`${apiBaseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Create order failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isRecord(data) || typeof data.id !== 'string') {
    throw new Error('Create order failed: invalid API response')
  }

  return { id: data.id }
}

export async function getOrder(apiBaseUrl: string, id: string): Promise<Order> {
  const token = authStore.get()
  const response = await authFetch(`${apiBaseUrl}/api/orders/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Get order failed (${response.status}): ${msg}`)
  }

  return (await response.json()) as Order
}

export async function listAdminOrders(apiBaseUrl: string, token: string): Promise<Order[]> {
  const response = await authFetch(`${apiBaseUrl}/api/admin/orders`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`List orders failed (${response.status}): ${msg}`)
  }

  return (await response.json()) as Order[]
}

export async function updateAdminOrder(
  apiBaseUrl: string,
  token: string,
  id: string,
  input: { status: OrderStatus; trackingNumber?: string | null },
): Promise<Order> {
  const response = await authFetch(`${apiBaseUrl}/api/admin/orders/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    throw new Error(`Update order failed (${response.status}): ${msg}`)
  }

  return (await response.json()) as Order
}
