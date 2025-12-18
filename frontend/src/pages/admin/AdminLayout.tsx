import { useEffect, useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { authStore } from '../../api/authStore'

export function AdminLayout() {
  const navigate = useNavigate()
  const [token, setToken] = useState<string | null>(authStore.get())

  useEffect(() => {
    authStore.setListener(setToken)
    return () => authStore.clearListener()
  }, [])

  useEffect(() => {
    if (!token) {
      navigate('/login')
    }
  }, [token, navigate])

  const handleLogout = () => {
    authStore.clear()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/admin" className="text-lg font-semibold text-gray-900">
              Admin Panel
            </Link>
            <nav className="hidden space-x-6 md:flex">
              <Link
                to="/admin/perfumes"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Parfums
              </Link>
              <Link
                to="/admin/categories"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Catégories
              </Link>
              <Link
                to="/admin/shipping"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Livraison
              </Link>
              <Link
                to="/admin/orders"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Commandes
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Retour boutique
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
