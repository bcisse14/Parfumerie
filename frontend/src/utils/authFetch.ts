import { authStore } from '../api/authStore'

export type FetchOptions = RequestInit & {
  skipAuthRedirect?: boolean
}

let isRedirecting = false

/**
 * Enhanced fetch wrapper that handles JWT expiration
 * Automatically redirects to login on 401 errors (unless skipAuthRedirect is true)
 */
export async function authFetch(url: string, options: FetchOptions = {}): Promise<Response> {
  const { skipAuthRedirect, ...fetchOptions } = options

  const response = await fetch(url, fetchOptions)

  // Only treat specific 401 cases as an expired session.
  // (401 can also happen when the server/proxy drops the Authorization header, etc.)
  if (response.status === 401 && !skipAuthRedirect && !isRedirecting) {
    const token = authStore.get()
    if (token) {
      let looksExpired = false
      try {
        const cloned = response.clone()
        const contentType = cloned.headers.get('content-type') ?? ''
        if (contentType.includes('application/json')) {
          const data = (await cloned.json()) as unknown
          const message =
            typeof data === 'object' && data !== null && 'message' in data
              ? String((data as any).message)
              : ''
          looksExpired = message.toLowerCase().includes('expired')
        } else {
          const text = await cloned.text()
          looksExpired = text.toLowerCase().includes('expired jwt token')
        }
      } catch {
        // ignore parse errors
      }

      if (looksExpired) {
        isRedirecting = true
        authStore.clear()
        alert('Votre session a expiré. Veuillez vous reconnecter.')
        window.location.href = '/admin/login'
      }
    }
  }

  return response
}

/**
 * Helper to add auth header to existing headers
 */
export function addAuthHeader(
  headers: Record<string, string> = {},
  token: string | null
): Record<string, string> {
  if (token) {
    return { ...headers, authorization: `Bearer ${token}` }
  }
  return headers
}
