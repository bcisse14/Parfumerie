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
    void (async () => {
      try {
        setLoading(true)
        const data = await listPerfumes({ apiBaseUrl, filters })
        setPerfumes(data)
        
        // Load variants for each perfume
        const variantsMap: Record<string, PerfumeVariant[]> = {}
        await Promise.all(
          data.map(async (perfume) => {
            try {
              const perfumeVariants = await listVariants(apiBaseUrl, perfume.id)
              variantsMap[perfume.id] = perfumeVariants
            } catch {
              variantsMap[perfume.id] = []
            }
          })
        )
        setVariants(variantsMap)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur de chargement')
      } finally {
        setLoading(false)
      }
    })()
  }, [apiBaseUrl, filters])

  const handleQuickAdd = (perfume: Perfume, e: React.MouseEvent) => {
    e.preventDefault() // Prevent navigation to product page
    
    const perfumeVariants = variants[perfume.id] || []
    const variant = perfumeVariants.length > 0 ? perfumeVariants[0] : undefined
    
    addToCart(perfume, 1, variant)
    setAddedPerfumeId(perfume.id)
    
    // Clear success message after 2 seconds
    setTimeout(() => {
      setAddedPerfumeId(null)
    }, 2000)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Nos Parfums</h1>
        <p className="mt-2 text-gray-600">
          Découvrez notre sélection de fragrances d'exception
        </p>
      </div>

      {/* Filtres */}
      <div className="mb-6">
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
              className="h-80 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
            ></div>
          ))}
        </div>
      ) : perfumes.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
          <p className="text-gray-600">Aucun parfum disponible pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {perfumes.map((perfume) => (
            <Link
              key={perfume.id}
              to={`/product/${perfume.id}`}
              className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-lg"
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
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
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  {perfume.brand}
                </p>
                <h3 className="mt-1 text-base font-semibold text-gray-900 group-hover:text-gray-700">
                  {perfume.name}
                </h3>

                {perfume.scentFamily && (
                  <p className="mt-1 text-xs text-gray-600">{perfume.scentFamily}</p>
                )}

                {perfume.description ? (
                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                    {perfume.description}
                  </p>
                ) : null}

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">
                    {formatEur(perfume.priceCents)}
                  </span>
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
                  onClick={(e) => handleQuickAdd(perfume, e)}
                  disabled={perfume.stockQuantity === 0 && (!variants[perfume.id] || variants[perfume.id].length === 0 || variants[perfume.id].every(v => v.stockQuantity === 0))}
                  className="mt-3 w-full rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {addedPerfumeId === perfume.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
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
          ))}
        </div>
      )}
    </div>
  )
}
