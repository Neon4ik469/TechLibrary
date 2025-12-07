'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import BookCard from '@/component/BookCard'
import SearchBar from '@/component/SearchBar'
import FilterPanel from '@/component/FilterPanel'
import Header from '@/component/Header'
import { getAllBooks, searchBooks, getFilteredBooks, getGenres, getDifficulties } from '@/lib/bookApi'
import { Book } from '@/lib/supabaseClient'

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([])
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [availableGenres, setAvailableGenres] = useState<string[]>([])
  const [availableDifficulties, setAvailableDifficulties] = useState<string[]>([])

  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      setLoading(true)
      const [booksData, genresData, difficultiesData] = await Promise.all([
        getAllBooks(),
        getGenres(),
        getDifficulties()
      ])
      
      setBooks(booksData)
      setFilteredBooks(booksData)
      setAvailableGenres(genresData)
      setAvailableDifficulties(difficultiesData)
    } catch (error) {
      console.error('Error loading initial data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (query: string) => {
    try {
      setLoading(true)
      const searchResults = await searchBooks(query)
      setFilteredBooks(searchResults)
    } catch (error) {
      console.error('Error searching books:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = async (filters: { genre: string; difficulty: string }) => {
    try {
      setLoading(true)
      const filteredResults = await getFilteredBooks(filters)
      setFilteredBooks(filteredResults)
    } catch (error) {
      console.error('Error filtering books:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetFilters = async () => {
    try {
      setLoading(true)
      const allBooks = await getAllBooks()
      setFilteredBooks(allBooks)
    } catch (error) {
      console.error('Error resetting filters:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 bg-white/90 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg mb-6">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-gray-700 font-medium">
              {books.length > 0 ? `Доступно ${books.length} книг` : 'Загрузка библиотеки...'}
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Техническая библиотека
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Коллекция лучших технических книг для разработчиков
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-12">
          <SearchBar onSearch={handleSearch} />
          <FilterPanel 
            onFilterChange={handleFilterChange} 
            availableGenres={availableGenres}
            availableDifficulties={availableDifficulties}
          />
        </div>

        <div>
          {loading ? (
            <div className="text-center py-16">
              <div className="inline-flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="text-gray-600 text-lg">Загрузка книг...</span>
              </div>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white rounded-2xl p-12 shadow-lg max-w-md mx-auto">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Книги не найдены</h3>
                <p className="text-gray-600 mb-6">
                  Попробуйте изменить параметры поиска
                </p>
                <button 
                  onClick={resetFilters}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  Показать все книги
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Найдено книг: <span className="text-blue-600">{filteredBooks.length}</span>
                  </h2>
                  <p className="text-gray-600">Результаты поиска</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredBooks.map(book => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 mt-16">
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-gray-600">
            © {new Date().getFullYear()} TechLibrary. Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  )
}