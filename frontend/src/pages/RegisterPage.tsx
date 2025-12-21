import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/registerApi'
import { login } from '../api/authApi'
import { authStore } from '../api/authStore'
import { getMe } from '../api/meApi'

export function RegisterPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await register({ apiBaseUrl, email, password })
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
      setError(e instanceof Error ? e.message : "Échec de l'inscription")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-14">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-ink/10 bg-white/70 p-8 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/60">Espace client</p>
        <h1 className="mt-3 text-4xl font-bold leading-none text-ink">Créer un compte</h1>

        {error ? (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div>
            <label className="block text-sm font-medium text-ink/70">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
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
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
          >
            {loading ? 'Création…' : 'Créer le compte'}
          </button>
        </form>

        <div className="mt-4 text-sm text-ink/70">
          Déjà un compte ?{' '}
          <Link to="/login" className="font-semibold text-accent-700 underline hover:text-accent-600">
            Se connecter
          </Link>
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
