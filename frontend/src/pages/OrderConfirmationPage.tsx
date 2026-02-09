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
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative mb-10 overflow-hidden rounded-3xl border border-ink/10 bg-white/70 p-8 backdrop-blur">
        <div className="pointer-events-none absolute inset-0 text-ink/25">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 420"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <path
              d="M210 300c160-110 360-120 540-20 80 44 150 98 210 164"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M250 190c120-70 270-84 430-40 90 24 170 70 240 136"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M740 70c0-24-20-44-44-44h-52c-24 0-44 20-44 44v34c0 10-7 19-16 22-37 13-64 49-64 91v140c0 24 20 44 44 44h192c24 0 44-20 44-44V217c0-42-27-78-64-91-9-3-16-12-16-22V70Z"
              stroke="currentColor"
              strokeWidth="3"
            />
            <g opacity="0.7">
              <circle cx="990" cy="95" r="5" fill="currentColor" />
              <circle cx="1030" cy="138" r="3" fill="currentColor" />
              <circle cx="960" cy="152" r="3" fill="currentColor" />
              <circle cx="1068" cy="168" r="4" fill="currentColor" />
              <circle cx="1012" cy="202" r="3" fill="currentColor" />
            </g>
          </svg>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-paper/55 via-white/15 to-paper/55" />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/60">Confirmation</p>
          <h1 className="mt-3 text-4xl font-bold leading-none text-ink sm:text-5xl">Commande validée</h1>
          <p className="mt-4 max-w-prose text-ink/70">
            Merci — votre sillage est en préparation.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm text-ink/70">
            <span>
              Référence: <span className="font-semibold text-ink">{order.id}</span>
            </span>
            <span className="text-ink/30" aria-hidden="true">•</span>
            <span>
              Statut: <span className="font-semibold text-ink">{order.status}</span>
            </span>
            {order.trackingNumber ? (
              <>
                <span className="text-ink/30" aria-hidden="true">•</span>
                <span>
                  Suivi: <span className="font-semibold text-ink">{order.trackingNumber}</span>
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-ink/10 bg-white/70 p-6 backdrop-blur">
        <div className="mt-0 border-t-0 pt-0">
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
