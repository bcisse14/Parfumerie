import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { authStore } from '../api/authStore'

export function Layout() {
  const { cartCount } = useCart()
  const [isAuthenticated, setIsAuthenticated] = useState(!!authStore.get())

  useEffect(() => {
    const updateAuth = (token: string | null) => setIsAuthenticated(!!token)
    authStore.setListener(updateAuth)
    return () => authStore.clearListener()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-lg font-semibold text-gray-900">
              Parfumerie
            </Link>
            <nav className="hidden space-x-6 md:flex">
              <Link to="/" className="text-sm font-medium text-gray-700 hover:text-gray-900">
                Boutique
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/cart"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span>Panier ({cartCount})</span>
            </Link>

            <Link
              to={isAuthenticated ? '/admin' : '/login'}
              className="text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Admin
            </Link>
          </div>
        </div>
      </header>

      <Outlet />

      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-600">
            © {new Date().getFullYear()} Parfumerie. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  )
}
