import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useShipping } from '../context/ShippingContext'
import { confirmFakePayment, createStripeCheckoutSession } from '../api/paymentsApi'
import { useAuth } from '../context/AuthContext'

function formatEur(cents: number): string {
  const value = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value / 100)
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const { cartItems, subtotalCents } = useCart()
  const { shippingCents } = useShipping()
  const { isAuthenticated } = useAuth()

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const totalCents = subtotalCents + shippingCents

  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [line1, setLine1] = useState('')
  const [line2, setLine2] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('France')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const itemsPayload = useMemo(
    () =>
      cartItems.map((i) => ({
        perfumeId: i.perfume.id,
        variantId: i.variant?.id ?? null,
        quantity: i.quantity,
      })),
    [cartItems],
  )

  const canSubmit =
    !loading &&
    email.trim() !== '' &&
    name.trim() !== '' &&
    line1.trim() !== '' &&
    postalCode.trim() !== '' &&
    city.trim() !== '' &&
    country.trim() !== ''

  const paymentMode =
    ((import.meta.env.VITE_PAYMENT_MODE as string | undefined) ?? 'fake').toLowerCase()

  const submit = async () => {
    setError(null)
    setLoading(true)
    try {
      const payload = {
        customer: {
          email,
          name,
          phone: phone.trim() ? phone.trim() : null,
        },
        shippingAddress: {
          line1,
          line2: line2.trim() ? line2.trim() : null,
          postalCode,
          city,
          country,
        },
        items: itemsPayload,
      }

      if (paymentMode === 'stripe_checkout') {
        const result = await createStripeCheckoutSession(apiBaseUrl, payload)
        window.location.href = result.url
        return
      }

      const result = await confirmFakePayment(apiBaseUrl, payload)
      navigate(`/order/${result.orderId}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ink/10 bg-white/70 p-12 text-center backdrop-blur">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Votre panier est vide</h2>
          <p className="mt-2 text-ink/60">Ajoutez des parfums avant de commander.</p>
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

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ink/10 bg-white/70 p-12 text-center backdrop-blur">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Connexion requise</h2>
          <p className="mt-2 text-ink/60">Vous devez être connecté pour commander.</p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-full bg-ink px-7 py-3 text-base font-semibold text-white transition hover:bg-brand-800"
          >
            Se connecter
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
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
              d="M185 310c170-130 390-152 590-64 95 42 176 103 245 182"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M250 185c126-86 290-112 470-74 108 23 208 78 300 165"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M520 64h160"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M704 52c0-20-16-36-36-36h-84c-20 0-36 16-36 36v30c0 8-5 15-13 18-31 11-53 41-53 76v138c0 20 16 36 36 36h240c20 0 36-16 36-36V176c0-35-22-65-53-76-8-3-13-10-13-18v-30Z"
              stroke="currentColor"
              strokeWidth="3"
            />
            <g opacity="0.7">
              <circle cx="950" cy="92" r="5" fill="currentColor" />
              <circle cx="990" cy="135" r="3" fill="currentColor" />
              <circle cx="920" cy="150" r="3" fill="currentColor" />
              <circle cx="1030" cy="165" r="4" fill="currentColor" />
              <circle cx="975" cy="200" r="3" fill="currentColor" />
            </g>
          </svg>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-paper/55 via-white/15 to-paper/55" />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/60">Finaliser</p>
          <h1 className="mt-3 text-4xl font-bold leading-none text-ink sm:text-5xl">Commande</h1>
          <p className="mt-4 max-w-prose text-ink/70">
            Un dernier geste avant que votre fragrance prenne la route.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-ink/10 bg-white/70 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold text-ink">Informations de livraison</h2>

            {error ? (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {error}
              </div>
            ) : null}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-ink/70">Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                  type="email"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-ink/70">Nom complet</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-ink/70">Téléphone (optionnel)</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-ink/70">Adresse</label>
                <input
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-ink/70">Complément (optionnel)</label>
                <input
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-ink/70">Code postal</label>
                <input
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-ink/70">Ville</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-ink/70">Pays</label>
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                />
              </div>
            </div>
          </div>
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
              <div className="border-t border-ink/10 pt-4">
                <div className="flex items-center justify-between">
                  <dt className="text-base font-semibold text-ink">Total</dt>
                  <dd className="text-base font-semibold text-ink">{formatEur(totalCents)}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-6">
              {!canSubmit ? (
                <div className="rounded-md border border-ink/10 bg-paper p-3 text-sm text-ink/70">
                  Renseignez vos informations de livraison pour afficher le paiement.
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => void submit()}
                  className="w-full rounded-full bg-ink px-6 py-3 text-base font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/60"
                >
                  {loading
                    ? 'Paiement en cours…'
                    : paymentMode === 'stripe_checkout'
                      ? 'Payer avec Stripe'
                      : 'Payer'}
                </button>
              )}
            </div>

            <Link
              to="/cart"
              className="mt-4 block text-center text-sm font-semibold text-ink/70 hover:text-ink"
            >
              Retour au panier
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
