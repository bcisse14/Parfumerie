import { useState, useEffect } from 'react'
import {
  listPerfumes,
  createPerfume,
  updatePerfume,
  deletePerfume,
  type Perfume,
  type PerfumeNote,
} from '../../api/perfumesApi'
import { uploadImage } from '../../api/uploadApi'
import { authStore } from '../../api/authStore'

export function AdminPerfumesPage() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [description, setDescription] = useState('')
  const [priceCents, setPriceCents] = useState(0)
  const [stockQuantity, setStockQuantity] = useState(0)
  const [imageUrls, setImageUrls] = useState('')
  const [scentFamily, setScentFamily] = useState('')
  const [topNotes, setTopNotes] = useState('')
  const [heartNotes, setHeartNotes] = useState('')
  const [baseNotes, setBaseNotes] = useState('')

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

  useEffect(() => {
    void loadPerfumes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const parseNotes = (value: string): PerfumeNote[] =>
    value
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((name) => ({ name, percentage: 0 }))

  const resetForm = () => {
    setName('')
    setBrand('')
    setDescription('')
    setPriceCents(0)
    setStockQuantity(0)
    setImageUrls('')
    setScentFamily('')
    setTopNotes('')
    setHeartNotes('')
    setBaseNotes('')
    setEditingId(null)
  }

  const handleEdit = (perfume: Perfume) => {
    setEditingId(perfume.id)
    setName(perfume.name)
    setBrand(perfume.brand)
    setDescription(perfume.description || '')
    setPriceCents(perfume.priceCents)
    setStockQuantity(perfume.stockQuantity)
    setImageUrls(perfume.imageUrls.join(', '))
    setScentFamily(perfume.scentFamily || '')
    setTopNotes(perfume.topNotes.map((n) => n.name).join(', '))
    setHeartNotes(perfume.heartNotes.map((n) => n.name).join(', '))
    setBaseNotes(perfume.baseNotes.map((n) => n.name).join(', '))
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

      const currentUrls = imageUrls ? imageUrls.split(',').map((u) => u.trim()).filter(Boolean) : []
      setImageUrls([...currentUrls, ...uploadedUrls].join(', '))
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
        stockQuantity,
        imageUrls: imageUrls.split(',').map((u) => u.trim()).filter(Boolean),
        scentFamily: scentFamily || null,
        topNotes: parseNotes(topNotes),
        heartNotes: parseNotes(heartNotes),
        baseNotes: parseNotes(baseNotes),
        teneur: null,
        isOnSale: false,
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

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Gestion des Parfums</h1>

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

      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {editingId ? 'Modifier le parfum' : 'Créer un parfum'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Annuler
            </button>
          )}
        </div>

        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nom</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Marque</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Description (optionnel)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full rounded-md border-gray-300"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Images</label>

            <div className="mt-2 space-y-3">
              <div>
                <label className="block cursor-pointer rounded-md border-2 border-dashed border-gray-300 p-4 text-center hover:border-gray-400">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <span className="text-sm text-gray-600">
                    {uploading
                      ? 'Upload en cours...'
                      : 'Cliquez pour uploader des images (ou glissez-déposez)'}
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs text-gray-500">
                  Ou entrez des URLs (séparées par des virgules)
                </label>
                <input
                  type="text"
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 text-sm"
                  placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                />
              </div>

              {imageUrls && (
                <div className="flex flex-wrap gap-2">
                  {imageUrls
                    .split(',')
                    .map((u) => u.trim())
                    .filter(Boolean)
                    .map((url, idx) => (
                      <div key={idx} className="relative h-20 w-20">
                        <img
                          src={url}
                          alt={`Preview ${idx + 1}`}
                          className="h-full w-full rounded object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const urls = imageUrls
                              .split(',')
                              .map((u) => u.trim())
                              .filter((u) => u !== url)
                            setImageUrls(urls.join(', '))
                          }}
                          className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1 text-xs text-white hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Famille olfactive (optionnel)
            </label>
            <input
              type="text"
              value={scentFamily}
              onChange={(e) => setScentFamily(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="Floral, Boisé, Oriental..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Prix (€)</label>
            <input
              type="number"
              step="0.01"
              value={priceCents / 100}
              onChange={(e) => setPriceCents(Math.round(Number(e.target.value) * 100))}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="49.99"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Stock</label>
            <input
              type="number"
              value={stockQuantity}
              onChange={(e) => setStockQuantity(Number(e.target.value))}
              className="mt-1 block w-full rounded-md border-gray-300"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Notes de tête (séparées par des virgules)
            </label>
            <input
              type="text"
              value={topNotes}
              onChange={(e) => setTopNotes(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="Bergamote, Citron, Mandarine"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Notes de cœur (séparées par des virgules)
            </label>
            <input
              type="text"
              value={heartNotes}
              onChange={(e) => setHeartNotes(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="Rose, Jasmin, Lavande"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Notes de fond (séparées par des virgules)
            </label>
            <input
              type="text"
              value={baseNotes}
              onChange={(e) => setBaseNotes(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300"
              placeholder="Vanille, Musc, Bois de santal"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
            >
              {editingId ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Liste des parfums</h2>

        {loading ? (
          <p className="mt-4 text-sm text-gray-600">Chargement…</p>
        ) : perfumes.length === 0 ? (
          <p className="mt-4 text-sm text-gray-600">Aucun parfum.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Marque / Nom
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Prix
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Stock
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {perfumes.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      <span className="font-medium">{p.brand}</span> — {p.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {(p.priceCents / 100).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{p.stockQuantity}</td>
                    <td className="px-4 py-3 text-right text-sm">
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-gray-600 hover:text-gray-900 mr-3"
                      >
                        Modifier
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
    </div>
  )
}
