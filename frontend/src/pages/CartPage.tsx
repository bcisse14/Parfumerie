import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useShipping } from '../context/ShippingContext'

function formatEur(cents: number): string {
  const value = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(value / 100)
}

export function CartPage() {
  const { cartItems, updateQuantity, subtotalCents } = useCart()
  const { shipping, shippingCents } = useShipping()

  const totalCents = subtotalCents + shippingCents

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900">Votre panier est vide</h2>
          <p className="mt-2 text-gray-600">
            Découvrez nos parfums et ajoutez-les à votre panier.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-md bg-gray-900 px-6 py-3 text-base font-medium text-white"
          >
            Voir la boutique
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">Panier</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {cartItems.map((item) => {
              const itemKey = item.variant
                ? `${item.perfume.id}-${item.variant.id}`
                : item.perfume.id
              const priceCents = item.variant?.priceCents ?? item.perfume.priceCents
              const maxStock = item.variant?.stockQuantity ?? item.perfume.stockQuantity

              return (
                <li key={itemKey} className="p-4">
                  <div className="flex gap-4">
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
                      {item.perfume.imageUrls.length > 0 ? (
                        <img
                          src={item.perfume.imageUrls[0]}
                          alt={item.perfume.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-gray-100 to-gray-200"></div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between">
                        <div>
                          <p className="text-xs font-medium text-gray-500">
                            {item.perfume.brand}
                          </p>
                          <h3 className="text-sm font-semibold text-gray-900">
                            {item.perfume.name}
                          </h3>
                          {item.variant && (
                            <p className="text-xs text-gray-600">{item.variant.volumeMl} ML</p>
                          )}
                          <p className="mt-1 text-sm text-gray-600">
                            {formatEur(priceCents)} / unité
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">
                          {formatEur(priceCents * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <label className="text-sm text-gray-700">Quantité:</label>
                        <input
                          type="number"
                          min={0}
                          max={Math.max(0, maxStock)}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(itemKey, Number(e.target.value))}
                          className="w-20 rounded-md border-gray-300 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, 0)}
                          className="text-sm text-red-600 hover:text-red-800"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">Résumé</h2>

            <dl className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-600">Sous-total</dt>
                <dd className="font-medium text-gray-900">{formatEur(subtotalCents)}</dd>
              </div>

              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-600">Livraison</dt>
                <dd className="font-medium text-gray-900">{formatEur(shippingCents)}</dd>
              </div>

              {shipping ? (
                <p className="text-xs text-gray-600">
                  {shipping.policy === 'fixed'
                    ? `Forfait: ${formatEur(shipping.fixedFeeCents)}`
                    : shippingCents === 0
                      ? `Gratuit dès ${formatEur(shipping.freeShippingAboveCents)}`
                      : `Gratuit à partir de ${formatEur(shipping.freeShippingAboveCents)}`}
                </p>
              ) : null}

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <dt className="text-base font-semibold text-gray-900">Total</dt>
                  <dd className="text-base font-semibold text-gray-900">
                    {formatEur(totalCents)}
                  </dd>
                </div>
              </div>
            </dl>

            <button
              type="button"
              className="mt-6 w-full rounded-md bg-gray-900 px-6 py-3 text-base font-medium text-white"
            >
              Commander
            </button>
            <p className="mt-2 text-center text-xs text-gray-500">
              Paiement Stripe (à venir)
            </p>

            <Link
              to="/"
              className="mt-4 block text-center text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
