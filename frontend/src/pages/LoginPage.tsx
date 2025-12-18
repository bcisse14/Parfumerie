import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/authApi'
import { register } from '../api/registerApi'
import { authStore } from '../api/authStore'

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
      navigate('/admin')
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la connexion")
    }
  }

  const handleRegister = async () => {
    setError(null)
    setMessage(null)

    try {
      const result = await register({ apiBaseUrl, email, password })
      setMessage(`Compte créé : ${result.email}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'inscription")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-gray-900">Connexion Admin</h1>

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
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="admin@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => void handleRegister()}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-900"
            >
              S'inscrire
            </button>
          </div>
        </form>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 w-full text-center text-sm text-gray-600 hover:text-gray-900"
        >
          ← Retour à la boutique
        </button>
      </div>
    </div>
  )
}
