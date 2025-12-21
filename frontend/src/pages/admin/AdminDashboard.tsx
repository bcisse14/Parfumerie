import { Link } from 'react-router-dom'

export function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Tableau de bord</h1>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/admin/perfumes"
          className="rounded-lg border border-ink/10 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-ink">Parfums</h3>
          <p className="mt-2 text-sm text-ink/60">Gérer le catalogue</p>
        </Link>

        <Link
          to="/admin/categories"
          className="rounded-lg border border-ink/10 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-ink">Catégories</h3>
          <p className="mt-2 text-sm text-ink/60">Organiser les produits</p>
        </Link>

        <Link
          to="/admin/shipping"
          className="rounded-lg border border-ink/10 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-ink">Livraison</h3>
          <p className="mt-2 text-sm text-ink/60">Configurer les frais</p>
        </Link>

        <Link
          to="/admin/orders"
          className="rounded-lg border border-ink/10 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-ink">Commandes</h3>
          <p className="mt-2 text-sm text-ink/60">Suivre les ventes</p>
        </Link>
      </div>
    </div>
  )
}
