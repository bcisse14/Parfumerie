import { Link, NavLink, Outlet } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export function Layout() {
  const { cartCount } = useCart()
  const { isAuthenticated, isAdmin, logout } = useAuth()

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link to="/" className="leading-none">
              <span className="block text-3xl font-bold text-ink font-brand">Parfumerie</span>
              <span className="hidden text-xs font-medium uppercase tracking-[0.2em] text-ink/50 sm:block">
                Maison de fragrances
              </span>
            </Link>

            <nav className="hidden items-center rounded-full border border-ink/10 bg-white/70 p-1 md:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-ink text-paper' : 'text-ink/70 hover:text-ink'
                  }`
                }
              >
                Boutique
              </NavLink>
              <NavLink
                to="/promotions"
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-ink text-paper' : 'text-ink/70 hover:text-ink'
                  }`
                }
              >
                Promotions
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/cart"
              className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-2 text-sm font-medium text-ink/80 transition hover:bg-white"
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
              <span className="hidden sm:inline">Panier</span>
              <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-paper">
                {cartCount}
              </span>
            </Link>

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="rounded-full px-3 py-2 text-sm font-medium text-ink/70 transition hover:text-ink"
              >
                Connexion
              </Link>
            ) : (
              <button
                type="button"
                onClick={logout}
                className="rounded-full px-3 py-2 text-sm font-medium text-ink/70 transition hover:text-ink"
              >
                Déconnexion
              </button>
            )}

            {isAdmin ? (
              <Link
                to="/admin"
                className="rounded-full border border-ink/10 bg-white/70 px-3 py-2 text-sm font-medium text-ink/70 transition hover:bg-white hover:text-ink"
              >
                Admin
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <Outlet />

      <footer className="mt-16 border-t border-ink/10 bg-paper/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-2xl font-bold text-ink font-brand">Parfumerie</p>
              <p className="mt-1 text-sm text-ink/60">
                © {new Date().getFullYear()} — Tous droits réservés.
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm font-medium">
              <Link to="/" className="text-ink/60 hover:text-ink">
                Boutique
              </Link>
              <Link to="/promotions" className="text-ink/60 hover:text-ink">
                Promotions
              </Link>
              <Link to="/cart" className="text-ink/60 hover:text-ink">
                Panier
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
