import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { listPerfumes, type Perfume, type PerfumeFilters as Filters } from '../api/perfumesApi'
import { listVariants, type PerfumeVariant } from '../api/variantsApi'
import { useCart } from '../context/CartContext'
import { PerfumeFilters } from '../components/PerfumeFilters'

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

export function HomePage() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([])
  const [variants, setVariants] = useState<Record<string, PerfumeVariant[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addedPerfumeId, setAddedPerfumeId] = useState<string | null>(null)
  const [filters, setFilters] = useState<Filters>({})
  const { addToCart } = useCart()

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  // Extract unique scent families and notes from all perfumes
  const { availableScentFamilies, availableNotes } = useMemo(() => {
    const families = new Set<string>()
    const notes = new Set<string>()

    perfumes.forEach(p => {
      if (p.scentFamily) families.add(p.scentFamily)
      p.topNotes.forEach(n => notes.add(n.name))
      p.heartNotes.forEach(n => notes.add(n.name))
      p.baseNotes.forEach(n => notes.add(n.name))
    })

    return {
      availableScentFamilies: Array.from(families).sort(),
      availableNotes: Array.from(notes).sort(),
    }
  }, [perfumes])

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await listPerfumes({ apiBaseUrl, filters })
        if (!cancelled) setPerfumes(data)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Erreur de chargement')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [apiBaseUrl, filters])

  const handleQuickAdd = async (perfume: Perfume, e: React.MouseEvent) => {
    e.preventDefault() // Prevent navigation to product page

    let perfumeVariants = variants[perfume.id]

    // Only fetch variants when needed (avoids blocking initial rendering).
    if (perfume.stockQuantity === 0 && perfumeVariants === undefined) {
      try {
        const fetched = await listVariants(apiBaseUrl, perfume.id)
        setVariants(prev => ({ ...prev, [perfume.id]: fetched }))
        perfumeVariants = fetched
      } catch {
        setVariants(prev => ({ ...prev, [perfume.id]: [] }))
        perfumeVariants = []
      }
    }

    const variant = perfumeVariants
      ? perfumeVariants.find(v => v.stockQuantity > 0) ?? perfumeVariants[0]
      : undefined

    if (perfume.stockQuantity === 0 && (!variant || variant.stockQuantity === 0)) {
      return
    }

    addToCart(perfume, 1, variant)
    setAddedPerfumeId(perfume.id)
    
    // Clear success message after 2 seconds
    setTimeout(() => {
      setAddedPerfumeId(null)
    }, 2000)
  }

  const renderPerfumeCard = (perfume: Perfume) => (
    <Link
      key={perfume.id}
      to={`/product/${perfume.id}`}
      className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-white/70 backdrop-blur transition hover:bg-white hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-paper">
        {perfume.isOnSale ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-semibold text-ink">
            Promo
          </span>
        ) : null}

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
            {perfume.isOnSale && typeof perfume.effectivePriceCents === 'number' ? (
              <span className="text-xs text-ink/50 line-through">
                {formatEur(perfume.priceCents)}
              </span>
            ) : null}
            <span className="text-lg font-bold text-ink">
              {formatEur(
                perfume.isOnSale && typeof perfume.effectivePriceCents === 'number'
                  ? perfume.effectivePriceCents
                  : perfume.priceCents,
              )}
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

        <button
          onClick={(e) => {
            void handleQuickAdd(perfume, e)
          }}
          disabled={
            perfume.stockQuantity === 0 &&
            Array.isArray(variants[perfume.id]) &&
            (variants[perfume.id].length === 0 || variants[perfume.id].every((v) => v.stockQuantity === 0))
          }
          className="mt-3 w-full rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-brand-800 disabled:bg-ink/30 disabled:cursor-not-allowed transition-colors"
        >
          {addedPerfumeId === perfume.id ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Ajouté!
            </span>
          ) : (
            'Ajouter au panier'
          )}
        </button>
      </div>
    </Link>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 overflow-hidden rounded-3xl border border-ink/10 bg-white/70 backdrop-blur">
        <div className="grid gap-8 p-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink/60">
              Nouvelle collection
            </p>
            <h1 className="mt-3 text-5xl font-bold leading-none text-ink sm:text-6xl">
              Des parfums
              <span className="block text-accent-600">inoubliables</span>
            </h1>
            <p className="mt-4 max-w-prose text-ink/70">
              Explorez des accords rares, des flacons élégants et des tailles adaptées à votre usage.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/promotions"
                className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition hover:bg-brand-800"
              >
                Voir les promotions
              </Link>
              <Link
                to="/"
                className="rounded-full border border-ink/15 bg-white/70 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-white"
              >
                Découvrir la boutique
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-paper p-6">
            <p className="text-sm font-semibold text-ink">Pourquoi nous choisir</p>
            <div className="mt-4 grid gap-3 text-sm text-ink/70">
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent-500"></span>
                <p>Des tailles (ex: 50ML, 100ML) pour chaque besoin.</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent-500"></span>
                <p>Des promotions claires avec prix avant/après.</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent-500"></span>
                <p>Commande rapide et suivi de livraison.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="mb-8 rounded-2xl border border-ink/10 bg-white/70 p-5 backdrop-blur">
        <PerfumeFilters
          onFiltersChange={setFilters}
          availableScentFamilies={availableScentFamilies}
          availableNotes={availableNotes}
        />
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-lg border border-ink/10 bg-paper"
            ></div>
          ))}
        </div>
      ) : perfumes.length === 0 ? (
        <div className="rounded-lg border border-ink/10 bg-white p-12 text-center">
          <p className="text-ink/60">Aucun parfum disponible pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {perfumes.map(renderPerfumeCard)}
        </div>
      )}
    </div>
  )
}
