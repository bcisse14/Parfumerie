import { useState, useEffect } from 'react'
import type { PerfumeFilters as Filters } from '../api/perfumesApi'

type Props = {
  onFiltersChange: (filters: Filters) => void
  availableScentFamilies: string[]
  availableNotes: string[]
}

export function PerfumeFilters({ onFiltersChange, availableScentFamilies, availableNotes }: Props) {
  const [search, setSearch] = useState('')
  const [gender, setGender] = useState<string>('')
  const [scentFamily, setScentFamily] = useState<string>('')
  const [isOnSale, setIsOnSale] = useState(false)
  const [minPrice, setMinPrice] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<string>('')
  const [selectedNotes, setSelectedNotes] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      const filters: Filters = {}
      
      if (search.trim()) filters.search = search.trim()
      if (gender) filters.gender = gender
      if (scentFamily) filters.scentFamily = scentFamily
      if (isOnSale) filters.isOnSale = true
      if (minPrice) filters.minPrice = Math.round(parseFloat(minPrice) * 100)
      if (maxPrice) filters.maxPrice = Math.round(parseFloat(maxPrice) * 100)
      if (selectedNotes.length > 0) filters.notes = selectedNotes

      onFiltersChange(filters)
    }, 300) // Debounce de 300ms

    return () => clearTimeout(timer)
  }, [search, gender, scentFamily, isOnSale, minPrice, maxPrice, selectedNotes, onFiltersChange])

  const handleReset = () => {
    setSearch('')
    setGender('')
    setScentFamily('')
    setIsOnSale(false)
    setMinPrice('')
    setMaxPrice('')
    setSelectedNotes([])
  }

  const toggleNote = (note: string) => {
    setSelectedNotes(prev => 
      prev.includes(note) 
        ? prev.filter(n => n !== note)
        : [...prev, note]
    )
  }

  const activeFiltersCount = 
    (search ? 1 : 0) +
    (gender ? 1 : 0) +
    (scentFamily ? 1 : 0) +
    (isOnSale ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0) +
    (selectedNotes.length > 0 ? 1 : 0)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-ink/10">
      {/* Barre de recherche toujours visible */}
      <div className="p-4">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou marque..."
            className="w-full pl-10 pr-4 py-2 border border-ink/15 rounded-md focus:ring-2 focus:ring-accent-500 focus:border-transparent"
          />
          <svg
            className="absolute left-3 top-2.5 h-5 w-5 text-ink/40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-3 w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-ink/70 bg-paper rounded-md hover:bg-paper/80"
        >
          <span className="flex items-center gap-2">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filtres avancés
            {activeFiltersCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-ink bg-accent-500 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </span>
          <svg
            className={`h-5 w-5 transition-transform ${showFilters ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Filtres avancés (collapsibles) */}
      {showFilters && (
        <div className="px-4 pb-4 space-y-4 border-t border-ink/10 pt-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-ink/70">
              <input
                type="checkbox"
                checked={isOnSale}
                onChange={(e) => setIsOnSale(e.target.checked)}
                className="h-4 w-4 text-accent-600 border-ink/15 rounded focus:ring-accent-500"
              />
              En promotion
            </label>
          </div>

          {/* Genre */}
          <div>
            <label className="block text-sm font-medium text-ink/70 mb-2">
              Genre
            </label>
            <div className="flex flex-wrap gap-2">
              {['Homme', 'Femme', 'Mixte'].map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(gender === g ? '' : g)}
                  className={`px-4 py-2 text-sm rounded-md border transition-colors ${
                    gender === g
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-white text-ink/70 border-ink/15 hover:border-ink/30'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Famille olfactive */}
          {availableScentFamilies.length > 0 && (
            <div>
              <label htmlFor="scentFamily" className="block text-sm font-medium text-ink/70 mb-2">
                Famille olfactive
              </label>
              <select
                id="scentFamily"
                value={scentFamily}
                onChange={(e) => setScentFamily(e.target.value)}
                className="w-full px-3 py-2 border border-ink/15 rounded-md focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              >
                <option value="">Toutes les familles</option>
                {availableScentFamilies.map((family) => (
                  <option key={family} value={family}>
                    {family}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Prix */}
          <div>
            <label className="block text-sm font-medium text-ink/70 mb-2">
              Prix (€)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-ink/15 rounded-md focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-ink/15 rounded-md focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          {availableNotes.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-ink/70 mb-2">
                Notes ({selectedNotes.length} sélectionnée{selectedNotes.length !== 1 ? 's' : ''})
              </label>
              <div className="max-h-48 overflow-y-auto border border-ink/10 rounded-md p-2">
                <div className="space-y-1">
                  {availableNotes.map((note) => (
                    <label
                      key={note}
                      className="flex items-center px-2 py-1.5 hover:bg-paper rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedNotes.includes(note)}
                        onChange={() => toggleNote(note)}
                        className="h-4 w-4 text-accent-600 border-ink/15 rounded focus:ring-accent-500"
                      />
                      <span className="ml-2 text-sm text-ink/70">{note}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Bouton reset */}
          {activeFiltersCount > 0 && (
            <button
              onClick={handleReset}
              className="w-full px-4 py-2 text-sm font-medium text-ink/70 bg-paper rounded-md hover:bg-paper/80 transition-colors"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}
    </div>
  )
}
