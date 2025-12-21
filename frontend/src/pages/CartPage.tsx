import { Link, useNavigate } from 'react-router-dom'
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
  const navigate = useNavigate()
  const { cartItems, updateQuantity, subtotalCents } = useCart()
  const { shipping, shippingCents } = useShipping()

  const totalCents = subtotalCents + shippingCents

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ink/10 bg-white/70 p-12 text-center backdrop-blur">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Votre panier est vide</h2>
          <p className="mt-2 text-ink/60">
            Découvrez nos parfums et ajoutez-les à votre panier.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-ink px-7 py-3 text-base font-semibold text-white transition hover:bg-brand-800"
          >
            Voir la boutique
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Panier</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ul className="divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white/70 backdrop-blur">
            {cartItems.map((item) => {
              const itemKey = item.variant
                ? `${item.perfume.id}-${item.variant.id}`
                : item.perfume.id
              const unitPriceCents = item.variant
                ? typeof item.variant.effectivePriceCents === 'number' &&
                  item.variant.effectivePriceCents < item.variant.priceCents
                  ? item.variant.effectivePriceCents
                  : item.variant.priceCents
                : item.perfume.isOnSale &&
                    typeof item.perfume.effectivePriceCents === 'number' &&
                    item.perfume.effectivePriceCents < item.perfume.priceCents
                  ? item.perfume.effectivePriceCents
                  : item.perfume.priceCents

              const showPromo = item.variant
                ? typeof item.variant.effectivePriceCents === 'number' &&
                  item.variant.effectivePriceCents < item.variant.priceCents
                : item.perfume.isOnSale &&
                  typeof item.perfume.effectivePriceCents === 'number' &&
                  item.perfume.effectivePriceCents < item.perfume.priceCents

              const oldPriceCents = item.variant
                ? item.variant.priceCents
                : item.perfume.priceCents
              const maxStock = item.variant?.stockQuantity ?? item.perfume.stockQuantity

              return (
                <li key={itemKey} className="p-4">
                  <div className="flex gap-4">
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md bg-paper">
                      {item.perfume.imageUrls.length > 0 ? (
                        <img
                          src={item.perfume.imageUrls[0]}
                          alt={item.perfume.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-paper to-ink/10"></div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between">
                        <div>
                          <p className="text-xs font-medium text-ink/60">
                            {item.perfume.brand}
                          </p>
                          <h3 className="text-sm font-semibold text-ink">
                            {item.perfume.name}
                          </h3>
                          {item.variant && (
                            <p className="text-xs text-ink/60">{item.variant.volumeMl} ML</p>
                          )}

                          {showPromo ? (
                            <div className="mt-1">
                              <p className="text-xs text-ink/50 line-through">
                                {formatEur(oldPriceCents)}
                              </p>
                              <p className="text-sm text-ink/70">
                                {formatEur(unitPriceCents)} / unité
                              </p>
                            </div>
                          ) : (
                            <p className="mt-1 text-sm text-ink/60">
                              {formatEur(unitPriceCents)} / unité
                            </p>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-ink">
                          {formatEur(unitPriceCents * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <label className="text-sm text-ink/70">Quantité:</label>
                        <input
                          type="number"
                          min={0}
                          max={Math.max(0, maxStock)}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(itemKey, Number(e.target.value))}
                          className="w-20 rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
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
          <div className="rounded-3xl border border-ink/10 bg-white/70 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold text-ink">Résumé</h2>

            <dl className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <dt className="text-ink/60">Sous-total</dt>
                <dd className="font-medium text-ink">{formatEur(subtotalCents)}</dd>
              </div>

              <div className="flex items-center justify-between text-sm">
                <dt className="text-ink/60">Livraison</dt>
                <dd className="font-medium text-ink">{formatEur(shippingCents)}</dd>
              </div>

              {shipping ? (
                <p className="text-xs text-ink/60">
                  {shipping.policy === 'fixed'
                    ? `Forfait: ${formatEur(shipping.fixedFeeCents)}`
                    : shippingCents === 0
                      ? `Gratuit dès ${formatEur(shipping.freeShippingAboveCents)}`
                      : `Gratuit à partir de ${formatEur(shipping.freeShippingAboveCents)}`}
                </p>
              ) : null}

              <div className="border-t border-ink/10 pt-4">
                <div className="flex items-center justify-between">
                  <dt className="text-base font-semibold text-ink">Total</dt>
                  <dd className="text-base font-semibold text-ink">
                    {formatEur(totalCents)}
                  </dd>
                </div>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 w-full rounded-full bg-ink px-6 py-3 text-base font-semibold text-white transition hover:bg-brand-800"
            >
              Commander
            </button>
            <p className="mt-2 text-center text-xs text-ink/50">Paiement sécurisé via Stripe</p>

            <Link
              to="/"
              className="mt-4 block text-center text-sm font-semibold text-ink/70 hover:text-ink"
            >
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
