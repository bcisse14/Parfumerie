import { useEffect } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function AdminLayout() {
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin, me, logout } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    // Wait for /api/me before deciding.
    if (!me) {
      return
    }
    if (!isAdmin) {
      navigate('/')
    }
  }, [isAuthenticated, isAdmin, me, navigate])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-ink/10 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/admin" className="text-xl font-semibold tracking-wide text-ink">
              Admin Panel
            </Link>
            <nav className="hidden space-x-6 md:flex">
              <Link
                to="/admin/perfumes"
                className="text-sm font-medium text-ink/70 hover:text-accent-600"
              >
                Parfums
              </Link>
              <Link
                to="/admin/categories"
                className="text-sm font-medium text-ink/70 hover:text-accent-600"
              >
                Catégories
              </Link>
              <Link
                to="/admin/shipping"
                className="text-sm font-medium text-ink/70 hover:text-accent-600"
              >
                Livraison
              </Link>
              <Link
                to="/admin/orders"
                className="text-sm font-medium text-ink/70 hover:text-accent-600"
              >
                Commandes
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm font-medium text-ink/70 hover:text-accent-600"
            >
              Retour boutique
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md bg-ink px-3 py-2 text-sm font-medium text-paper hover:bg-brand-800"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!me ? (
          <div className="text-sm text-ink/60">Chargement…</div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  )
}
