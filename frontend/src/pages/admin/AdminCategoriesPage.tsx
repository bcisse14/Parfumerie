import { useEffect, useMemo, useState } from 'react'
import { authStore } from '../../api/authStore'
import {
  createAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  updateAdminCategory,
  type Category,
} from '../../api/categoriesApi'

export function AdminCategoriesPage() {
  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const token = authStore.get()

  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [newName, setNewName] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const load = async () => {
    if (!token) {
      setError('Non authentifié. Connectez-vous en admin.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await listAdminCategories(apiBaseUrl, token)
      setCategories(data)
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

  const count = useMemo(() => categories.length, [categories])

  const create = async () => {
    if (!token) return
    const name = newName.trim()
    if (!name) {
      setError('Nom requis.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      const created = await createAdminCategory(apiBaseUrl, token, name)
      setCategories((prev) => {
        const next = [...prev, created]
        next.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
        return next
      })
      setNewName('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (c: Category) => {
    setEditingId(c.id)
    setEditName(c.name)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditName('')
  }

  const saveEdit = async (id: string) => {
    if (!token) return
    const name = editName.trim()
    if (!name) {
      setError('Nom requis.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      const updated = await updateAdminCategory(apiBaseUrl, token, id, name)
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)).sort((a, b) => a.name.localeCompare(b.name, 'fr')))
      cancelEdit()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    if (!token) return
    if (!confirm('Supprimer cette catégorie ?')) return

    setSaving(true)
    setError(null)
    try {
      await deleteAdminCategory(apiBaseUrl, token, id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
      if (editingId === id) cancelEdit()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Catégories</h1>
          <p className="mt-2 text-sm text-ink/60">{count} catégorie(s)</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink"
        >
          Rafraîchir
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>
      ) : null}

      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-ink">Ajouter</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nom de la catégorie"
            className="block w-full rounded-md border-ink/15 focus:border-accent-600 focus:ring-accent-600"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => void create()}
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Ajouter
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-ink/10 bg-white">
        {loading ? (
          <div className="p-6 text-sm text-ink/60">Chargement…</div>
        ) : categories.length === 0 ? (
          <div className="p-6 text-sm text-ink/60">Aucune catégorie.</div>
        ) : (
          <ul className="divide-y divide-ink/10">
            {categories.map((c) => (
              <li key={c.id} className="p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">{c.name}</p>
                    <p className="mt-1 text-xs text-ink/50">Slug: {c.slug}</p>
                    <p className="mt-1 text-xs text-ink/50">ID: {c.id}</p>
                  </div>

                  {editingId === c.id ? (
                    <div className="flex flex-col gap-2 sm:w-[420px]">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="block w-full rounded-md border-ink/15 text-sm focus:border-accent-600 focus:ring-accent-600"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void saveEdit(c.id)}
                          className="flex-1 rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={cancelEdit}
                          className="flex-1 rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => startEdit(c)}
                        className="rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Renommer
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void remove(c.id)}
                        className="rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
