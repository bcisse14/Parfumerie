import { useEffect, useMemo, useState } from 'react'
import { authStore } from '../../api/authStore'
import { listAdminOrders, updateAdminOrder, type Order, type OrderStatus } from '../../api/ordersApi'

function formatEur(cents: number): string {
  const value = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value / 100)
}

const STATUSES: Array<{ value: OrderStatus; label: string }> = [
  { value: 'pending', label: 'En attente' },
  { value: 'paid', label: 'Payée' },
  { value: 'preparing', label: 'Préparation' },
  { value: 'shipped', label: 'Expédiée' },
  { value: 'delivered', label: 'Livrée' },
  { value: 'cancelled', label: 'Annulée' },
]

export function AdminOrdersPage() {
  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const token = authStore.get()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  const [draftStatus, setDraftStatus] = useState<Record<string, OrderStatus>>({})
  const [draftTracking, setDraftTracking] = useState<Record<string, string>>({})

  const load = async () => {
    if (!token) {
      setError('Non authentifié. Connectez-vous en admin.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await listAdminOrders(apiBaseUrl, token)
      setOrders(data)
      setDraftStatus((prev) => {
        const next = { ...prev }
        for (const o of data) next[o.id] = o.status
        return next
      })
      setDraftTracking((prev) => {
        const next = { ...prev }
        for (const o of data) next[o.id] = o.trackingNumber ?? ''
        return next
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl])

  const orderCount = useMemo(() => orders.length, [orders])

  const save = async (id: string) => {
    if (!token) return
    setSavingId(id)
    setError(null)
    try {
      const updated = await updateAdminOrder(apiBaseUrl, token, id, {
        status: draftStatus[id] ?? 'pending',
        trackingNumber: draftTracking[id]?.trim() ? draftTracking[id].trim() : null,
      })
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink">Commandes</h1>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink"
        >
          Rafraîchir
        </button>
      </div>

      <p className="mt-2 text-sm text-ink/60">{orderCount} commande(s)</p>

      {error ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="mt-8 rounded-lg border border-ink/10 bg-white">
        {loading ? (
          <div className="p-6 text-sm text-ink/60">Chargement…</div>
        ) : orders.length === 0 ? (
          <div className="p-6 text-sm text-ink/60">Aucune commande.</div>
        ) : (
          <ul className="divide-y divide-ink/10">
            {orders.map((o) => (
              <li key={o.id} className="p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">{o.id}</p>
                    <p className="mt-1 text-sm text-ink/60">{o.customerEmail}</p>
                    <p className="mt-1 text-sm text-ink/60">Total: {formatEur(o.totalCents)}</p>
                    <p className="mt-1 text-xs text-ink/50">Créée: {new Date(o.createdAt).toLocaleString('fr-FR')}</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 lg:w-[520px]">
                    <div>
                      <label className="text-xs font-medium text-ink/70">Statut</label>
                      <select
                        value={draftStatus[o.id] ?? o.status}
                        onChange={(e) =>
                          setDraftStatus((prev) => ({ ...prev, [o.id]: e.target.value as OrderStatus }))
                        }
                        className="mt-1 block w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-ink/70">Numéro de suivi</label>
                      <input
                        value={draftTracking[o.id] ?? ''}
                        onChange={(e) => setDraftTracking((prev) => ({ ...prev, [o.id]: e.target.value }))}
                        className="mt-1 block w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        onClick={() => void save(o.id)}
                        disabled={savingId === o.id}
                        className="w-full rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingId === o.id ? 'Enregistrement…' : 'Enregistrer'}
                      </button>
                    </div>
                  </div>
                </div>

                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-medium text-ink/70">Détails</summary>
                  <div className="mt-3 rounded-md border border-ink/10 p-4">
                    <p className="text-sm text-ink/70">
                      {o.shippingAddress.line1}
                      {o.shippingAddress.line2 ? `, ${o.shippingAddress.line2}` : ''}
                      , {o.shippingAddress.postalCode} {o.shippingAddress.city} ({o.shippingAddress.country})
                    </p>
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/70">
                      {o.items.map((it, idx) => (
                        <li key={`${o.id}-${idx}`}>
                          {it.quantity} × {it.brand} {it.name}
                          {it.volumeMl ? ` (${it.volumeMl} ML)` : ''} — {formatEur(it.lineTotalCents)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
