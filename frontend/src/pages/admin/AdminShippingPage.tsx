import { useEffect, useState } from 'react'
import { authStore } from '../../api/authStore'
import { authFetch } from '../../utils/authFetch'
import type { ShippingSettings } from '../../api/shippingSettingsApi'

function formatEur(cents: number): string {
  const value = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value / 100)
}

export function AdminShippingPage() {
  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'
  const token = authStore.get()

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [policy, setPolicy] = useState<ShippingSettings['policy']>('fixed')
  const [fixedFeeEur, setFixedFeeEur] = useState('5')
  const [freeAboveEur, setFreeAboveEur] = useState('50')

  const load = async () => {
    if (!token) {
      setError('Non authentifié. Connectez-vous en admin.')
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await authFetch(`${apiBaseUrl}/api/admin/shipping/settings`, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          authorization: `Bearer ${token}`,
        },
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Get shipping settings failed (${res.status}): ${text || res.statusText}`)
      }
      const data = (await res.json()) as ShippingSettings
      setPolicy(data.policy)
      setFixedFeeEur(String((data.fixedFeeCents / 100).toFixed(2)).replace(/\.00$/, ''))
      setFreeAboveEur(String((data.freeShippingAboveCents / 100).toFixed(2)).replace(/\.00$/, ''))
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

  const save = async () => {
    if (!token) return
    setSaving(true)
    setError(null)
    setSuccess(null)

    const fixedFeeCents = Math.max(0, Math.round(Number(fixedFeeEur.replace(',', '.')) * 100))
    const freeShippingAboveCents = Math.max(0, Math.round(Number(freeAboveEur.replace(',', '.')) * 100))

    try {
      const res = await authFetch(`${apiBaseUrl}/api/admin/shipping/settings`, {
        method: 'PUT',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          policy,
          fixedFeeCents,
          freeShippingAboveCents,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Update shipping settings failed (${res.status}): ${text || res.statusText}`)
      }
      const data = (await res.json()) as ShippingSettings
      setSuccess(`Mis à jour (actuel: ${formatEur(data.fixedFeeCents)} / seuil: ${formatEur(data.freeShippingAboveCents)})`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink">Livraison</h1>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink"
        >
          Rafraîchir
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {success}
        </div>
      ) : null}

      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        {loading ? (
          <p className="text-sm text-ink/60">Chargement…</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-ink/70">Politique</label>
              <select
                value={policy}
                onChange={(e) => setPolicy(e.target.value as ShippingSettings['policy'])}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              >
                <option value="fixed">Forfait</option>
                <option value="free_above_threshold">Gratuit au-dessus d’un seuil</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-ink/70">Frais fixes (€)</label>
              <input
                value={fixedFeeEur}
                onChange={(e) => setFixedFeeEur(e.target.value)}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-ink/70">Seuil gratuit (€)</label>
              <input
                value={freeAboveEur}
                onChange={(e) => setFreeAboveEur(e.target.value)}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void save()}
                className="mt-2 w-full rounded-md bg-ink px-6 py-3 text-base font-medium text-paper hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

