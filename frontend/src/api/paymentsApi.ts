import { authFetch } from '../utils/authFetch'
import { authStore } from './authStore'

type ShippingAddress = {
  line1: string
  line2?: string | null
  postalCode: string
  city: string
  country: string
}

type CreateStripeCheckoutSessionPayload = {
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

export async function createStripeCheckoutSession(
  apiBaseUrl: string,
  payload: CreateStripeCheckoutSessionPayload,
): Promise<{ url: string; orderId: string }>
{
  const token = authStore.get()
  const response = await authFetch(`${apiBaseUrl}/api/payments/stripe/checkout-session`, {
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
    throw new Error(`Stripe checkout failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isRecord(data) || typeof data.url !== 'string' || typeof data.orderId !== 'string') {
    throw new Error('Stripe checkout failed: invalid API response')
  }

  return { url: data.url, orderId: data.orderId }
}

export async function createStripePaymentIntent(
  apiBaseUrl: string,
  payload: CreateStripeCheckoutSessionPayload,
): Promise<{ clientSecret: string; orderId: string }>
{
  const token = authStore.get()
  const response = await authFetch(`${apiBaseUrl}/api/payments/stripe/payment-intent`, {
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
    throw new Error(`Stripe payment failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isRecord(data) || typeof data.clientSecret !== 'string' || typeof data.orderId !== 'string') {
    throw new Error('Stripe payment failed: invalid API response')
  }

  return { clientSecret: data.clientSecret, orderId: data.orderId }
}

export async function confirmFakePayment(
  apiBaseUrl: string,
  payload: CreateStripeCheckoutSessionPayload,
): Promise<{ orderId: string; status: string }>
{
  const token = authStore.get()
  const response = await authFetch(`${apiBaseUrl}/api/payments/fake/confirm`, {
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
    throw new Error(`Fake payment failed (${response.status}): ${msg}`)
  }

  const data: unknown = await response.json()
  if (!isRecord(data) || typeof data.orderId !== 'string' || typeof data.status !== 'string') {
    throw new Error('Fake payment failed: invalid API response')
  }

  return { orderId: data.orderId, status: data.status }
}
