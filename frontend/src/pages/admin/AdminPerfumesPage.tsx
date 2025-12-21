import { useState, useEffect } from 'react'
import {
  listPerfumes,
  createPerfume,
  updatePerfume,
  deletePerfume,
  type Perfume,
  type PerfumeNote,
} from '../../api/perfumesApi'
import {
  listVariants,
  createVariant,
  deleteVariant,
  type PerfumeVariant,
} from '../../api/variantsApi'
import { uploadImage } from '../../api/uploadApi'
import { authStore } from '../../api/authStore'

export function AdminPerfumesPage() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [managingVariantsFor, setManagingVariantsFor] = useState<string | null>(null)
  const [variants, setVariants] = useState<PerfumeVariant[]>([])

  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [description, setDescription] = useState('')
  const [priceCents, setPriceCents] = useState(0)
  const [salePriceCents, setSalePriceCents] = useState<number | null>(null)
  const [discountPercent, setDiscountPercent] = useState<number | null>(null)
  const [stockQuantity, setStockQuantity] = useState(0)
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [scentFamily, setScentFamily] = useState('')
  const [gender, setGender] = useState('')
  const [teneur, setTeneur] = useState<number | ''>('')
  const [topNotes, setTopNotes] = useState<PerfumeNote[]>([])
  const [heartNotes, setHeartNotes] = useState<PerfumeNote[]>([])
  const [baseNotes, setBaseNotes] = useState<PerfumeNote[]>([])

  // Variant form
  const [varVolume, setVarVolume] = useState(50)
  const [varPrice, setVarPrice] = useState(0)
  const [varStock, setVarStock] = useState(0)
  const [varSalePriceCents, setVarSalePriceCents] = useState<number | null>(null)
  const [varDiscountPercent, setVarDiscountPercent] = useState<number | null>(null)

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const loadPerfumes = async () => {
    try {
      const token = authStore.get()
      const data = await listPerfumes({ apiBaseUrl, token })
      setPerfumes(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }

  const loadVariants = async (perfumeId: string) => {
    try {
      const token = authStore.get()
      const data = await listVariants(apiBaseUrl, perfumeId, token)
      setVariants(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur de chargement variants')
    }
  }

  useEffect(() => {
    void loadPerfumes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (managingVariantsFor) {
      void loadVariants(managingVariantsFor)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [managingVariantsFor])

  const resetForm = () => {
    setName('')
    setBrand('')
    setDescription('')
    setPriceCents(0)
    setSalePriceCents(null)
    setDiscountPercent(null)
    setStockQuantity(0)
    setImageUrls([])
    setScentFamily('')
    setGender('')
    setTeneur('')
    setTopNotes([])
    setHeartNotes([])
    setBaseNotes([])
    setEditingId(null)
  }

  const handleEdit = (perfume: Perfume) => {
    setEditingId(perfume.id)
    setName(perfume.name)
    setBrand(perfume.brand)
    setDescription(perfume.description || '')
    setPriceCents(perfume.priceCents)
    setSalePriceCents(perfume.salePriceCents ?? null)
    setDiscountPercent(perfume.discountPercent ?? null)
    setStockQuantity(perfume.stockQuantity)
    setImageUrls(perfume.imageUrls)
    setScentFamily(perfume.scentFamily || '')
    setGender(perfume.gender || '')
    setTeneur(perfume.teneur ?? '')
    setTopNotes(perfume.topNotes)
    setHeartNotes(perfume.heartNotes)
    setBaseNotes(perfume.baseNotes)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce parfum ?')) return

    try {
      const token = authStore.get()
      if (!token) throw new Error('Non authentifié')

      await deletePerfume(apiBaseUrl, token, id)
      setMessage('Parfum supprimé avec succès')
      await loadPerfumes()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Échec de la suppression')
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setError(null)

    try {
      const token = authStore.get()
      if (!token) throw new Error('Non authentifié')

      const uploadedUrls: string[] = []

      for (const file of Array.from(files)) {
        const url = await uploadImage(apiBaseUrl, token, file)
        uploadedUrls.push(url)
      }

      setImageUrls([...imageUrls, ...uploadedUrls])
      setMessage(`${uploadedUrls.length} image(s) uploadée(s)`)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'upload")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)

    try {
      const token = authStore.get()
      if (!token) throw new Error('Non authentifié')

      const perfumeData = {
        apiBaseUrl,
        token,
        name,
        brand,
        description: description || null,
        priceCents,
        salePriceCents,
        discountPercent,
        stockQuantity,
        imageUrls,
        scentFamily: scentFamily || null,
        gender: gender || null,
        teneur: teneur === '' ? null : teneur,
        topNotes,
        heartNotes,
        baseNotes,
      }

      if (editingId) {
        await updatePerfume({ ...perfumeData, id: editingId })
        setMessage('Parfum modifié avec succès')
      } else {
        await createPerfume(perfumeData)
        setMessage('Parfum créé avec succès')
      }

      resetForm()
      await loadPerfumes()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'opération")
    }
  }

  const addNote = (type: 'top' | 'heart' | 'base', name: string, percentage: number) => {
    const note: PerfumeNote = { name, percentage }
    if (type === 'top') setTopNotes([...topNotes, note])
    else if (type === 'heart') setHeartNotes([...heartNotes, note])
    else setBaseNotes([...baseNotes, note])
  }

  const removeNote = (type: 'top' | 'heart' | 'base', index: number) => {
    if (type === 'top') setTopNotes(topNotes.filter((_, i) => i !== index))
    else if (type === 'heart') setHeartNotes(heartNotes.filter((_, i) => i !== index))
    else setBaseNotes(baseNotes.filter((_, i) => i !== index))
  }

  const handleAddVariant = async () => {
    if (!managingVariantsFor) return

    try {
      const token = authStore.get()
      if (!token) throw new Error('Non authentifié')

      await createVariant({
        apiBaseUrl,
        token,
        perfumeId: managingVariantsFor,
        volumeMl: varVolume,
        priceCents: Math.round(varPrice * 100),
        salePriceCents: varSalePriceCents,
        discountPercent: varDiscountPercent,
        stockQuantity: varStock,
      })

      setMessage('Variant créé')
      await loadVariants(managingVariantsFor)
      setVarVolume(50)
      setVarPrice(0)
      setVarStock(0)
      setVarSalePriceCents(null)
      setVarDiscountPercent(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Échec de création variant')
    }
  }

  const handleDeleteVariant = async (variantId: string) => {
    if (!managingVariantsFor) return
    if (!confirm('Supprimer ce variant ?')) return

    try {
      const token = authStore.get()
      if (!token) throw new Error('Non authentifié')

      await deleteVariant(apiBaseUrl, token, managingVariantsFor, variantId)
      setMessage('Variant supprimé')
      await loadVariants(managingVariantsFor)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Échec suppression variant')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Gestion des Parfums</h1>

      {error ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {message}
        </div>
      ) : null}

      {/* Perfume Form */}
      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">
            {editingId ? 'Modifier le parfum' : 'Créer un parfum'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-ink/60 hover:text-ink"
            >
              Annuler
            </button>
          )}
        </div>

        <form className="mt-4 space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink/70">Nom</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">Marque</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">
                Famille olfactive
              </label>
              <input
                type="text"
                value={scentFamily}
                onChange={(e) => setScentFamily(e.target.value)}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                placeholder="Floral, Boisé..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">
                Genre
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              >
                <option value="">Non spécifié</option>
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
                <option value="Mixte">Mixte</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">Réduction (%)</label>
              <input
                type="number"
                min={0}
                max={90}
                step={1}
                value={discountPercent ?? ''}
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '') {
                    setDiscountPercent(null)
                    return
                  }
                  const value = Math.max(0, Math.min(90, Math.round(Number(raw))))
                  setDiscountPercent(Number.isFinite(value) ? value : null)
                  setSalePriceCents(null)
                }}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                placeholder="Ex: 20"
              />
              <p className="mt-1 text-xs text-ink/50">Laissez vide si vous utilisez un prix promo.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">Prix promo (€)</label>
              <input
                type="number"
                step="0.01"
                value={salePriceCents === null ? '' : salePriceCents / 100}
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '') {
                    setSalePriceCents(null)
                    return
                  }
                  const value = Math.round(Number(raw) * 100)
                  setSalePriceCents(Number.isFinite(value) ? value : null)
                  setDiscountPercent(null)
                }}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                placeholder="Ex: 49.90"
              />
              <p className="mt-1 text-xs text-ink/50">Laissez vide si vous utilisez un pourcentage.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">Teneur (sur 5)</label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.5}
                value={teneur}
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '') {
                    setTeneur('')
                    return
                  }
                  const value = Number(raw)
                  setTeneur(Number.isFinite(value) ? value : '')
                }}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
                placeholder="Ex: 4.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">
                Prix de base (€)
                <span className="ml-1 text-xs font-normal text-ink/50">
                  (Utilisé uniquement si aucune taille n'est définie)
                </span>
              </label>
              <input
                type="number"
                step="0.01"
                value={priceCents / 100}
                onChange={(e) => setPriceCents(Math.round(Number(e.target.value) * 100))}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink/70">
                Stock de base
                <span className="ml-1 text-xs font-normal text-ink/50">
                  (Utilisé uniquement si aucune taille n'est définie)
                </span>
              </label>
              <input
                type="number"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink/70">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
            />
          </div>

          {/* Images */}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink/70">Images</label>
            <label className="block cursor-pointer rounded-md border-2 border-dashed border-ink/20 p-4 text-center hover:border-ink/30">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
              <span className="text-sm text-ink/60">
                {uploading ? 'Upload en cours...' : 'Cliquez pour uploader'}
              </span>
            </label>
            {imageUrls.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {imageUrls.map((url, idx) => (
                  <div key={idx} className="relative h-20 w-20">
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      className="h-full w-full rounded object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== idx))}
                      className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1 text-xs text-white hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-4">
            <h3 className="text-md font-semibold text-ink">Notes olfactives</h3>

            {['top', 'heart', 'base'].map((type) => {
              const noteType = type as 'top' | 'heart' | 'base'
              const notes =
                noteType === 'top' ? topNotes : noteType === 'heart' ? heartNotes : baseNotes
              const label =
                noteType === 'top'
                  ? 'Notes de tête'
                  : noteType === 'heart'
                    ? 'Notes de cœur'
                    : 'Notes de fond'

              return (
                <div key={type} className="rounded border border-ink/10 p-4">
                  <p className="mb-2 text-sm font-medium text-ink/70">{label}</p>
                  <div className="space-y-2">
                    {notes.map((note, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-sm text-ink/70">
                          {note.name} — {note.percentage}%
                        </span>
                        <button
                          type="button"
                          onClick={() => removeNote(noteType, idx)}
                          className="text-red-600 text-xs hover:text-red-800"
                        >
                          Supprimer
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      placeholder="Nom"
                      className="flex-1 rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                      id={`note-name-${type}`}
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="%"
                      className="w-20 rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                      id={`note-percent-${type}`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nameInput = document.getElementById(
                          `note-name-${type}`
                        ) as HTMLInputElement
                        const percentInput = document.getElementById(
                          `note-percent-${type}`
                        ) as HTMLInputElement
                        if (nameInput.value && percentInput.value) {
                          addNote(noteType, nameInput.value, Number(percentInput.value))
                          nameInput.value = ''
                          percentInput.value = ''
                        }
                      }}
                      className="rounded bg-ink px-3 py-1 text-sm text-paper hover:bg-brand-800"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div>
            <button
              type="submit"
              className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-brand-800"
            >
              {editingId ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>

      {/* Perfumes List */}
      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-ink">Liste des parfums</h2>

        {loading ? (
          <p className="mt-4 text-sm text-ink/60">Chargement…</p>
        ) : perfumes.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">Aucun parfum.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-ink/10">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-ink/50">
                    Marque / Nom
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-ink/50">
                    Prix
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-ink/50">
                    Stock
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-ink/50">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {perfumes.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-sm text-ink">
                      <span className="font-medium">{p.brand}</span> — {p.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-ink">
                      {(p.priceCents / 100).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3 text-sm text-ink">{p.stockQuantity}</td>
                    <td className="px-4 py-3 text-right text-sm space-x-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-ink/60 hover:text-ink"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => setManagingVariantsFor(p.id)}
                        className="text-accent-700 hover:text-accent-600"
                      >
                        Tailles
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Variant Management Modal */}
      {managingVariantsFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="max-w-2xl w-full rounded-lg bg-white p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-ink">Gestion des tailles</h2>
              <button
                onClick={() => setManagingVariantsFor(null)}
                className="text-ink/50 hover:text-ink/70"
              >
                ✕
              </button>
            </div>

            {/* Add Variant Form */}
            <div className="mb-4 rounded border border-ink/10 p-4">
              <p className="mb-3 text-sm font-medium text-ink/70">Ajouter une taille</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-ink/60">Volume (ML)</label>
                  <input
                    type="number"
                    value={varVolume}
                    onChange={(e) => setVarVolume(Number(e.target.value))}
                    className="w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink/60">Prix (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={varPrice}
                    onChange={(e) => setVarPrice(Number(e.target.value))}
                    className="w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink/60">Stock</label>
                  <input
                    type="number"
                    value={varStock}
                    onChange={(e) => setVarStock(Number(e.target.value))}
                    className="w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                  />
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-ink/60">Prix promo (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={varSalePriceCents === null ? '' : varSalePriceCents / 100}
                    onChange={(e) => {
                      const raw = e.target.value
                      if (raw === '') {
                        setVarSalePriceCents(null)
                        return
                      }
                      const cents = Math.round(Number(raw) * 100)
                      setVarSalePriceCents(Number.isFinite(cents) ? cents : null)
                      setVarDiscountPercent(null)
                    }}
                    className="w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                    placeholder="Ex: 49.90"
                  />
                  <p className="mt-1 text-xs text-ink/50">Laissez vide si vous utilisez un pourcentage.</p>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink/60">Réduction (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    step={1}
                    value={varDiscountPercent ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value
                      if (raw === '') {
                        setVarDiscountPercent(null)
                        return
                      }
                      const value = Math.max(0, Math.min(90, Math.round(Number(raw))))
                      setVarDiscountPercent(Number.isFinite(value) ? value : null)
                      setVarSalePriceCents(null)
                    }}
                    className="w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                    placeholder="Ex: 20"
                  />
                  <p className="mt-1 text-xs text-ink/50">Laissez vide si vous utilisez un prix promo.</p>
                </div>
              </div>

              <button
                onClick={handleAddVariant}
                className="mt-3 rounded bg-ink px-4 py-2 text-sm text-paper hover:bg-brand-800"
              >
                Ajouter
              </button>
            </div>

            {/* Variants List */}
            <div>
              <p className="mb-2 text-sm font-medium text-ink/70">Tailles existantes</p>
              {variants.length === 0 ? (
                <p className="text-sm text-ink/50">Aucune taille définie</p>
              ) : (
                <div className="space-y-2">
                  {variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded border border-ink/10 p-3"
                    >
                      <div className="text-sm">
                        <span className="font-medium">{v.volumeMl} ML</span> —{' '}
                        {typeof v.effectivePriceCents === 'number' && v.effectivePriceCents < v.priceCents ? (
                          <>
                            <span className="text-ink/50 line-through">{(v.priceCents / 100).toFixed(2)} €</span>{' '}
                            <span className="font-medium">{(v.effectivePriceCents / 100).toFixed(2)} €</span>
                          </>
                        ) : (
                          <>{(v.priceCents / 100).toFixed(2)} €</>
                        )}{' '}
                        — Stock: {v.stockQuantity}
                      </div>
                      <button
                        onClick={() => handleDeleteVariant(v.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
