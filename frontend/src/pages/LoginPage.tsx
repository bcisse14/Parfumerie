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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-14">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 text-ink/25">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 700"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <path
              d="M688 132c0-30-24-54-54-54h-68c-30 0-54 24-54 54v48c0 12-8 23-19 27-45 16-77 59-77 109v250c0 30 24 54 54 54h260c30 0 54-24 54-54V316c0-50-32-93-77-109-11-4-19-15-19-27v-48Z"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              d="M540 150h160"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M430 330c70-54 170-74 270-58 53 9 104 30 150 62"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M420 420c78-30 164-36 250-16 62 14 120 42 170 82"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M392 520c88-12 178-2 260 30 60 24 114 58 160 100"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <g stroke="currentColor" strokeWidth="3" opacity="0.9">
              <path d="M220 560c38-70 70-105 96-105 30 0 60 40 92 120" strokeLinecap="round" />
              <path d="M272 520c22-44 44-66 66-66 22 0 44 22 66 66" strokeLinecap="round" />
              <path d="M240 605h250" strokeLinecap="round" />
              <path d="M260 605c18-22 40-34 66-34 26 0 48 12 66 34" strokeLinecap="round" />
            </g>

            <g opacity="0.7">
              <circle cx="880" cy="160" r="6" fill="currentColor" />
              <circle cx="920" cy="210" r="4" fill="currentColor" />
              <circle cx="850" cy="230" r="3" fill="currentColor" />
              <circle cx="980" cy="260" r="5" fill="currentColor" />
              <circle cx="910" cy="300" r="3" fill="currentColor" />
              <circle cx="1020" cy="220" r="4" fill="currentColor" />
            </g>
          </svg>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-paper/70 via-white/30 to-paper/70" />
      </div>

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
