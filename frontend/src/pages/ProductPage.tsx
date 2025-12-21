import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { listPerfumes, type Perfume } from '../api/perfumesApi'
import { listVariants, type PerfumeVariant } from '../api/variantsApi'
import { useCart } from '../context/CartContext'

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
    <div className="mt-3 flex items-center gap-1" aria-label={`Teneur ${formatTeneur(value)}/5`}>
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
      <span className="ml-2 text-sm text-ink/60">{formatTeneur(value)}/5</span>
    </div>
  )
}

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [perfume, setPerfume] = useState<Perfume | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [variants, setVariants] = useState<PerfumeVariant[]>([])
  const [selectedVariant, setSelectedVariant] = useState<PerfumeVariant | null>(null)
  const [showAddedModal, setShowAddedModal] = useState(false)

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  useEffect(() => {
    void (async () => {
      try {
        const data = await listPerfumes({ apiBaseUrl })
        const found = data.find((p) => p.id === id)
        if (!found) {
          setError('Produit introuvable')
        } else {
          setPerfume(found)
          // Load variants
          const variantsData = await listVariants(apiBaseUrl, found.id)
          setVariants(variantsData)
          if (variantsData.length > 0) {
            setSelectedVariant(variantsData[0])
          }
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur de chargement')
      } finally {
        setLoading(false)
      }
    })()
  }, [apiBaseUrl, id])

  const handleAddToCart = () => {
    if (perfume && quantity > 0) {
      addToCart(perfume, quantity, selectedVariant ?? undefined)
      setShowAddedModal(true)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl border border-ink/10 bg-white/70 backdrop-blur"></div>
      </div>
    )
  }

  if (error || !perfume) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
          {error || 'Produit introuvable'}
        </div>
      </div>
    )
  }

  const effectivePriceCents = perfume.effectivePriceCents

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 rounded-3xl border border-ink/10 bg-white/70 p-6 backdrop-blur lg:grid-cols-2 lg:p-8">
        <div className="space-y-4">
          {perfume.imageUrls.length > 0 ? (
            <div className="aspect-square overflow-hidden rounded-2xl border border-ink/10 bg-paper">
              <img
                src={perfume.imageUrls[selectedImageIndex]}
                alt={perfume.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square overflow-hidden rounded-2xl border border-ink/10 bg-gradient-to-br from-paper to-ink/10"></div>
          )}

          {perfume.imageUrls.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {perfume.imageUrls.map((url, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square overflow-hidden rounded-md bg-paper transition-all ${
                    selectedImageIndex === index
                      ? 'ring-2 ring-accent-600 ring-offset-2 ring-offset-paper'
                      : 'hover:opacity-75'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${perfume.name} - ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-ink/60">
              {perfume.brand}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">{perfume.name}</h1>

            {typeof perfume.teneur === 'number' ? <Stars value={perfume.teneur} /> : null}

            {perfume.scentFamily && (
              <p className="mt-2 text-sm text-ink/60">Famille: {perfume.scentFamily}</p>
            )}

            {selectedVariant ? (
              typeof selectedVariant.effectivePriceCents === 'number' &&
              selectedVariant.effectivePriceCents < selectedVariant.priceCents ? (
                <div className="mt-4">
                  <p className="text-sm text-ink/50 line-through">
                    {formatEur(selectedVariant.priceCents)}
                  </p>
                  <p className="text-3xl font-bold text-ink">
                    {formatEur(selectedVariant.effectivePriceCents)}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-3xl font-bold text-ink">
                  {formatEur(selectedVariant.priceCents)}
                </p>
              )
            ) : perfume.isOnSale && typeof effectivePriceCents === 'number' && effectivePriceCents < perfume.priceCents ? (
              <div className="mt-4">
                <p className="text-sm text-ink/50 line-through">{formatEur(perfume.priceCents)}</p>
                <p className="text-3xl font-bold text-ink">{formatEur(effectivePriceCents)}</p>
              </div>
            ) : (
              <p className="mt-4 text-3xl font-bold text-ink">{formatEur(perfume.priceCents)}</p>
            )}

            {perfume.description ? (
              <p className="mt-6 text-ink/70">{perfume.description}</p>
            ) : (
              <p className="mt-6 text-ink/50">Description à venir.</p>
            )}
          </div>

          {(perfume.topNotes.length > 0 ||
            perfume.heartNotes.length > 0 ||
            perfume.baseNotes.length > 0) && (
            <div className="mt-6 space-y-3 rounded-lg border border-ink/10 bg-white p-4">
              <h3 className="text-sm font-semibold text-ink">Notes olfactives</h3>
              {perfume.topNotes.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-ink/60">Notes de tête</p>
                  <div className="space-y-2">
                    {perfume.topNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-xs text-ink/70">{note.name}</span>
                          <span className="text-xs text-ink/50">{note.percentage}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full bg-accent-500"
                            style={{ width: `${note.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {perfume.heartNotes.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-ink/60">Notes de cœur</p>
                  <div className="space-y-2">
                    {perfume.heartNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-xs text-ink/70">{note.name}</span>
                          <span className="text-xs text-ink/50">{note.percentage}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full bg-accent-500"
                            style={{ width: `${note.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {perfume.baseNotes.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-ink/60">Notes de fond</p>
                  <div className="space-y-2">
                    {perfume.baseNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-xs text-ink/70">{note.name}</span>
                          <span className="text-xs text-ink/50">{note.percentage}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full bg-accent-500"
                            style={{ width: `${note.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 border-t border-ink/10 pt-8">
            {variants.length > 0 && (
              <div className="mb-6">
                <label className="mb-2 block text-sm font-medium text-ink/70">Taille</label>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`rounded-md border px-4 py-2 text-sm font-medium ${
                        selectedVariant?.id === variant.id
                          ? 'border-ink bg-ink text-white'
                          : 'border-ink/15 bg-white text-ink hover:bg-paper'
                      }`}
                    >
                      {variant.volumeMl} ML
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-ink/70">Quantité</label>
              <input
                type="number"
                min={1}
                max={Math.max(1, selectedVariant?.stockQuantity ?? perfume.stockQuantity)}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-20 rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                disabled={(selectedVariant?.stockQuantity ?? perfume.stockQuantity) === 0}
              />
            </div>

            <p className="mt-4 text-sm text-ink/60">
              {(selectedVariant?.stockQuantity ?? perfume.stockQuantity) > 0
                ? `${selectedVariant?.stockQuantity ?? perfume.stockQuantity} unité(s) disponible(s)`
                : 'Rupture de stock'}
            </p>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={(selectedVariant?.stockQuantity ?? perfume.stockQuantity) === 0}
              className="mt-6 w-full rounded-full bg-ink px-6 py-3 text-base font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/60"
            >
              {(selectedVariant?.stockQuantity ?? perfume.stockQuantity) > 0
                ? 'Ajouter au panier'
                : 'Indisponible'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-3 w-full rounded-full border border-ink/15 bg-white/70 px-6 py-3 text-base font-semibold text-ink transition hover:bg-white"
            >
              Continuer mes achats
            </button>
          </div>
        </div>
      </div>

      {showAddedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
          <div className="w-full max-w-md rounded-lg border border-ink/10 bg-white p-6">
            <div className="flex items-center justify-center mb-4">
              <div className="rounded-full bg-green-100 p-3">
                <svg
                  className="h-6 w-6 text-green-600"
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
              </div>
            </div>
            <h3 className="mb-2 text-center text-lg font-semibold text-ink">
              Produit ajouté au panier
            </h3>
            <p className="mb-6 text-center text-sm text-ink/60">
              {perfume?.name} a été ajouté à votre panier
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddedModal(false)
                  navigate('/')
                }}
                className="flex-1 rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-paper"
              >
                Continuer mes achats
              </button>
              <button
                onClick={() => {
                  setShowAddedModal(false)
                  navigate('/cart')
                }}
                className="flex-1 rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink/90"
              >
                Voir le panier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
