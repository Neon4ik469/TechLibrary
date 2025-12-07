'use client'
import { useState } from 'react'
import { getGenreDisplayName, getDifficultyDisplayName } from '@/lib/constants'

interface FilterPanelProps {
  onFilterChange: (filters: { genre: string; difficulty: string }) => void
  availableGenres: string[]
  availableDifficulties: string[]
}

export default function FilterPanel({ 
  onFilterChange, 
  availableGenres, 
  availableDifficulties 
}: FilterPanelProps) {
  const [filters, setFilters] = useState({ 
    genre: '', 
    difficulty: '' 
  })

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const clearFilters = () => {
    const clearedFilters = { genre: '', difficulty: '' }
    setFilters(clearedFilters)
    onFilterChange(clearedFilters)
  }

  const hasActiveFilters = filters.genre || filters.difficulty

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Фильтры</h3>
          <p className="text-gray-600">Уточните поиск</p>
        </div>
        
        {hasActiveFilters && (
          <button 
            onClick={clearFilters}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <span>×</span>
            Сбросить фильтры
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Категория
          </label>
          <select
            value={filters.genre}
            onChange={(e) => handleFilterChange('genre', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="">Все категории</option>
            {availableGenres.map(genre => (
              <option key={genre} value={genre}>
                {getGenreDisplayName(genre)}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Уровень сложности
          </label>
          <select
            value={filters.difficulty}
            onChange={(e) => handleFilterChange('difficulty', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="">Любой уровень</option>
            {availableDifficulties.map(difficulty => (
              <option key={difficulty} value={difficulty}>
                {getDifficultyDisplayName(difficulty)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Активные фильтры:</p>
          <div className="flex flex-wrap gap-2">
            {filters.genre && (
              <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                {getGenreDisplayName(filters.genre)}
                <button 
                  onClick={() => handleFilterChange('genre', '')}
                  className="hover:text-blue-600 ml-1"
                >
                  ×
                </button>
              </span>
            )}
            {filters.difficulty && (
              <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                {getDifficultyDisplayName(filters.difficulty)}
                <button 
                  onClick={() => handleFilterChange('difficulty', '')}
                  className="hover:text-green-600 ml-1"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}