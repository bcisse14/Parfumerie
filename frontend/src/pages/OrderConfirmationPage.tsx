import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder, type Order } from '../api/ordersApi'
import { useCart } from '../context/CartContext'

function formatEur(cents: number): string {
  const value = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value / 100)
}

export function OrderConfirmationPage() {
  const { id } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { clearCart } = useCart()

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  useEffect(() => {
    if (!id) return
    void (async () => {
      try {
        const data = await getOrder(apiBaseUrl, id)
        setOrder(data)
        clearCart()
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur inconnue')
      }
    })()
  }, [apiBaseUrl, clearCart, id])

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-24 animate-pulse rounded-lg border border-ink/10 bg-paper" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-ink/10 bg-white p-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Merci pour votre commande</h1>
        <p className="mt-2 text-sm text-ink/60">
          Référence: <span className="font-medium text-ink">{order.id}</span>
        </p>
        <p className="mt-1 text-sm text-ink/60">
          Statut: <span className="font-medium text-ink">{order.status}</span>
        </p>
        {order.trackingNumber ? (
          <p className="mt-1 text-sm text-ink/60">
            Suivi: <span className="font-medium text-ink">{order.trackingNumber}</span>
          </p>
        ) : null}

        <div className="mt-6 border-t border-ink/10 pt-6">
          <h2 className="text-lg font-semibold text-ink">Livraison</h2>
          <p className="mt-2 text-sm text-ink/70">
            {order.customerName} — {order.customerEmail}
          </p>
          <p className="mt-1 text-sm text-ink/70">{order.shippingAddress.line1}</p>
          {order.shippingAddress.line2 ? (
            <p className="text-sm text-ink/70">{order.shippingAddress.line2}</p>
          ) : null}
          <p className="text-sm text-ink/70">
            {order.shippingAddress.postalCode} {order.shippingAddress.city} — {order.shippingAddress.country}
          </p>
        </div>

        <div className="mt-6 border-t border-ink/10 pt-6">
          <h2 className="text-lg font-semibold text-ink">Articles</h2>
          <ul className="mt-4 divide-y divide-ink/10 rounded-lg border border-ink/10">
            {order.items.map((i, idx) => (
              <li key={`${i.perfumeId}-${i.variantId ?? 'base'}-${idx}`} className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-ink/60">{i.brand}</p>
                    <p className="text-sm font-semibold text-ink">{i.name}</p>
                    {i.volumeMl ? <p className="text-xs text-ink/60">{i.volumeMl} ML</p> : null}
                    <p className="mt-1 text-xs text-ink/60">
                      {i.quantity} × {formatEur(i.unitPriceCents)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-ink">{formatEur(i.lineTotalCents)}</p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-ink/60">Sous-total</dt>
              <dd className="font-medium text-ink">{formatEur(order.subtotalCents)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink/60">Livraison</dt>
              <dd className="font-medium text-ink">{formatEur(order.shippingCents)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-ink/10 pt-3">
              <dt className="text-base font-semibold text-ink">Total</dt>
              <dd className="text-base font-semibold text-ink">{formatEur(order.totalCents)}</dd>
            </div>
          </dl>
        </div>

        <Link
          to="/"
          className="mt-6 inline-block rounded-md bg-ink px-6 py-3 text-base font-medium text-white hover:bg-ink/90"
        >
          Retour à la boutique
        </Link>
      </div>
    </div>
  )
}
