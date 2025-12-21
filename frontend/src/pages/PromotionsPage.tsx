import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listPerfumes, type Perfume } from '../api/perfumesApi'

function formatEur(cents: number): string {
  const value = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(value / 100)
}

function formatTeneur(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value)
}

function Stars({ value }: { value: number }) {
  const total = 5
  const rounded = Math.max(0, Math.min(5, Math.round(value * 2) / 2))

  return (
    <div className="flex items-center gap-1" aria-label={`Teneur ${formatTeneur(value)}/5`}>
      {Array.from({ length: total }).map((_, i) => {
        const delta = rounded - i
        const fillPercent = delta >= 1 ? 100 : delta >= 0.5 ? 50 : 0
        return (
          <div key={i} className="relative h-4 w-4" aria-hidden="true">
            <svg viewBox="0 0 20 20" className="h-4 w-4 text-ink/20" fill="currentColor">
              <path d="M10 15.27L16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z" />
            </svg>
            {fillPercent > 0 ? (
              <div className="absolute inset-0 overflow-hidden" style={{ width: `${fillPercent}%` }}>
                <svg viewBox="0 0 20 20" className="h-4 w-4 text-accent-600" fill="currentColor">
                  <path d="M10 15.27L16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z" />
                </svg>
              </div>
            ) : null}
          </div>
        )
      })}
      <span className="ml-2 text-xs text-ink/60">{formatTeneur(value)}/5</span>
    </div>
  )
}

export function PromotionsPage() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true)
        const data = await listPerfumes({ apiBaseUrl })
        setPerfumes(data.filter((p) => p.isOnSale))
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur de chargement')
      } finally {
        setLoading(false)
      }
    })()
  }, [apiBaseUrl])

  const renderPerfumeCard = (perfume: Perfume) => (
    <Link
      key={perfume.id}
      to={`/product/${perfume.id}`}
      className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-white/70 backdrop-blur transition hover:bg-white hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-paper">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-semibold text-ink">
          Promo
        </span>

        {perfume.imageUrls.length > 0 ? (
          <img
            src={perfume.imageUrls[0]}
            alt={perfume.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-gray-100 to-gray-200"></div>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/60">{perfume.brand}</p>
        <h3 className="mt-1 text-base font-semibold text-ink group-hover:text-accent-600">
          {perfume.name}
        </h3>

        {typeof perfume.teneur === 'number' ? (
          <div className="mt-2">
            <Stars value={perfume.teneur} />
          </div>
        ) : null}

        {perfume.scentFamily && <p className="mt-1 text-xs text-ink/60">{perfume.scentFamily}</p>}

        {perfume.description ? (
          <p className="mt-2 line-clamp-2 text-sm text-ink/70">{perfume.description}</p>
        ) : null}

        <div className="mt-4 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-ink/50 line-through">
              {formatEur(perfume.priceCents)}
            </span>
            <span className="text-lg font-bold text-ink">
              {formatEur(typeof perfume.effectivePriceCents === 'number' ? perfume.effectivePriceCents : perfume.priceCents)}
            </span>
          </div>
          {perfume.stockQuantity > 0 ? (
            <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
              En stock
            </span>
          ) : (
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
              Rupture
            </span>
          )}
        </div>
      </div>
    </Link>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 overflow-hidden rounded-3xl border border-ink/10 bg-white/70 p-8 backdrop-blur">
        <h1 className="text-5xl font-bold leading-none text-ink sm:text-6xl">Promotions</h1>
        <p className="mt-4 max-w-prose text-ink/70">
          Les meilleures offres du moment, avec un prix avant/après clair.
        </p>
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>
      ) : null}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-ink/10 bg-white/70 backdrop-blur"
            ></div>
          ))}
        </div>
      ) : perfumes.length === 0 ? (
        <div className="rounded-3xl border border-ink/10 bg-white/70 p-12 text-center backdrop-blur">
          <p className="text-ink/60">Aucun article en promotion pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {perfumes.map(renderPerfumeCard)}
        </div>
      )}
    </div>
  )
}
