import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authStore } from '../api/authStore'
import { getMe } from '../api/meApi'

export function OAuthCallbackPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [asyncError, setAsyncError] = useState<string | null>(null)

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const paramError = params.get('error')
  const token = params.get('token')

  const paramErrorMessage = useMemo(() => {
    if (!paramError) return null
    if (paramError === 'oauth_not_configured') {
      return "OAuth n'est pas configuré côté serveur."
    }
    return `Connexion OAuth échouée: ${paramError}`
  }, [paramError])

  useEffect(() => {
    if (paramErrorMessage) {
      return
    }

    if (!token) return

    void (async () => {
      try {
        authStore.save(token)
        const me = await getMe(apiBaseUrl, token)
        navigate(me.roles.includes('ROLE_ADMIN') ? '/admin' : '/')
      } catch {
        authStore.clear()
        setAsyncError('Connexion OAuth échouée.')
      }
    })()

  }, [apiBaseUrl, navigate, token, paramErrorMessage])

  const finalError =
    paramErrorMessage ?? (token ? asyncError : 'Connexion OAuth échouée: token manquant.')

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-xl font-semibold text-ink">Connexion…</h1>
      {finalError ? (
        <p className="mt-4 text-sm text-red-700">{finalError}</p>
      ) : (
        <p className="mt-4 text-sm text-ink/60">Redirection en cours.</p>
      )}
    </div>
  )
}
