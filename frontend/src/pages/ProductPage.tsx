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
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-lg bg-gray-100"></div>
      </div>
    )
  }

  if (error || !perfume) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
          {error || 'Produit introuvable'}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          {perfume.imageUrls.length > 0 ? (
            <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
              <img
                src={perfume.imageUrls[selectedImageIndex]}
                alt={perfume.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square overflow-hidden rounded-lg bg-gradient-to-br from-gray-100 to-gray-200"></div>
          )}

          {perfume.imageUrls.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {perfume.imageUrls.map((url, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square overflow-hidden rounded-md bg-gray-100 transition-all ${
                    selectedImageIndex === index
                      ? 'ring-2 ring-indigo-600 ring-offset-2'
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
            <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
              {perfume.brand}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">{perfume.name}</h1>

            {perfume.scentFamily && (
              <p className="mt-2 text-sm text-gray-600">Famille: {perfume.scentFamily}</p>
            )}

            {selectedVariant ? (
              <p className="mt-4 text-3xl font-bold text-gray-900">
                {formatEur(selectedVariant.priceCents)}
              </p>
            ) : (
              <p className="mt-4 text-3xl font-bold text-gray-900">
                {formatEur(perfume.priceCents)}
              </p>
            )}

            {perfume.description ? (
              <p className="mt-6 text-gray-700">{perfume.description}</p>
            ) : (
              <p className="mt-6 text-gray-500">Description à venir.</p>
            )}
          </div>

          {(perfume.topNotes.length > 0 ||
            perfume.heartNotes.length > 0 ||
            perfume.baseNotes.length > 0) && (
            <div className="mt-6 space-y-3 rounded-lg border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-900">Notes olfactives</h3>
              {perfume.topNotes.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">Notes de tête</p>
                  <div className="space-y-2">
                    {perfume.topNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-700">{note.name}</span>
                          <span className="text-xs text-gray-500">{note.percentage}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400"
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
                  <p className="text-xs font-medium text-gray-500 mb-2">Notes de cœur</p>
                  <div className="space-y-2">
                    {perfume.heartNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-700">{note.name}</span>
                          <span className="text-xs text-gray-500">{note.percentage}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-rose-400"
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
                  <p className="text-xs font-medium text-gray-500 mb-2">Notes de fond</p>
                  <div className="space-y-2">
                    {perfume.baseNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-700">{note.name}</span>
                          <span className="text-xs text-gray-500">{note.percentage}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-400"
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

          <div className="mt-8 border-t border-gray-200 pt-8">
            {variants.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Taille</label>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`rounded-md border px-4 py-2 text-sm font-medium ${
                        selectedVariant?.id === variant.id
                          ? 'border-gray-900 bg-gray-900 text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {variant.volumeMl} ML
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">Quantité</label>
              <input
                type="number"
                min={1}
                max={Math.max(1, selectedVariant?.stockQuantity ?? perfume.stockQuantity)}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-20 rounded-md border-gray-300"
                disabled={(selectedVariant?.stockQuantity ?? perfume.stockQuantity) === 0}
              />
            </div>

            <p className="mt-4 text-sm text-gray-600">
              {(selectedVariant?.stockQuantity ?? perfume.stockQuantity) > 0
                ? `${selectedVariant?.stockQuantity ?? perfume.stockQuantity} unité(s) disponible(s)`
                : 'Rupture de stock'}
            </p>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={(selectedVariant?.stockQuantity ?? perfume.stockQuantity) === 0}
              className="mt-6 w-full rounded-md bg-gray-900 px-6 py-3 text-base font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {(selectedVariant?.stockQuantity ?? perfume.stockQuantity) > 0
                ? 'Ajouter au panier'
                : 'Indisponible'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-3 w-full rounded-md border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-900"
            >
              Continuer mes achats
            </button>
          </div>
        </div>
      </div>

      {showAddedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="max-w-md w-full rounded-lg bg-white p-6">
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
            <h3 className="text-center text-lg font-semibold text-gray-900 mb-2">
              Produit ajouté au panier
            </h3>
            <p className="text-center text-sm text-gray-600 mb-6">
              {perfume?.name} a été ajouté à votre panier
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddedModal(false)
                  navigate('/')
                }}
                className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Continuer mes achats
              </button>
              <button
                onClick={() => {
                  setShowAddedModal(false)
                  navigate('/cart')
                }}
                className="flex-1 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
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
