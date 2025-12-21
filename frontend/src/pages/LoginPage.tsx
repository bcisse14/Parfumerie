import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/authApi'
import { authStore } from '../api/authStore'
import { getMe } from '../api/meApi'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)

    try {
      const result = await login({ apiBaseUrl, email, password })
      authStore.save(result.token)

      try {
        const me = await getMe(apiBaseUrl, result.token)
        const isAdmin = me.roles.includes('ROLE_ADMIN')
        navigate(isAdmin ? '/admin' : '/')
      } catch {
        navigate('/')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la connexion")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-14">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-ink/10 bg-white/70 p-8 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/60">Espace client</p>
        <h1 className="mt-3 text-4xl font-bold leading-none text-ink">Connexion</h1>

        {error ? (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {message}
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm font-medium text-ink/70">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              placeholder="admin@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink/70">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Se connecter
          </button>
        </form>

        <div className="mt-4 text-sm text-ink/70">
          Pas de compte ?{' '}
          <Link to="/register" className="font-semibold text-accent-700 underline hover:text-accent-600">
            Créer un compte
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={() => {
              window.location.href = `${apiBaseUrl}/api/oauth/google/start`
            }}
            className="w-full rounded-full border border-ink/15 bg-white/70 px-4 py-3 text-sm font-semibold text-ink transition hover:bg-white"
          >
            Continuer avec Google
          </button>
          <button
            type="button"
            onClick={() => {
              window.location.href = `${apiBaseUrl}/api/oauth/microsoft/start`
            }}
            className="w-full rounded-full border border-ink/15 bg-white/70 px-4 py-3 text-sm font-semibold text-ink transition hover:bg-white"
          >
            Continuer avec Microsoft (Outlook)
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 w-full text-center text-sm font-semibold text-ink/60 hover:text-ink"
        >
          ← Retour à la boutique
        </button>
      </div>
    </div>
  )
}
