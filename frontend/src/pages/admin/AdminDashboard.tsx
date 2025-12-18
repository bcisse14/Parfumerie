import { Link } from 'react-router-dom'

export function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/admin/perfumes"
          className="rounded-lg border border-gray-200 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-gray-900">Parfums</h3>
          <p className="mt-2 text-sm text-gray-600">Gérer le catalogue</p>
        </Link>

        <Link
          to="/admin/categories"
          className="rounded-lg border border-gray-200 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-gray-900">Catégories</h3>
          <p className="mt-2 text-sm text-gray-600">Organiser les produits</p>
        </Link>

        <Link
          to="/admin/shipping"
          className="rounded-lg border border-gray-200 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-gray-900">Livraison</h3>
          <p className="mt-2 text-sm text-gray-600">Configurer les frais</p>
        </Link>

        <Link
          to="/admin/orders"
          className="rounded-lg border border-gray-200 bg-white p-6 transition hover:shadow-md"
        >
          <h3 className="text-lg font-semibold text-gray-900">Commandes</h3>
          <p className="mt-2 text-sm text-gray-600">Suivre les ventes</p>
        </Link>
      </div>
    </div>
  )
}
