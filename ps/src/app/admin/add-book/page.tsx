'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FileUploader from '@/component/FileUploader'
import { createBook } from '@/lib/bookApi'
import { Book } from '@/lib/supabaseClient'
import { GENRES, DIFFICULTIES, LANGUAGES } from '@/lib/constants'

export default function AddBookPage() {
  const router = useRouter()
  
  const [bookData, setBookData] = useState<Partial<Book>>({
    title: '',
    author: '',
    description: '',
    genre: 'programming',
    difficulty: 'beginner',
    year: new Date().getFullYear(),
    language: 'russian',
    is_published: true
  })
  
  const [coverUrl, setCoverUrl] = useState<string>('')
  const [pdfUrl, setPdfUrl] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState(false)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    
    setBookData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : 
              type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              value
    }))
    
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!bookData.title?.trim()) {
      setError('Введите название книги')
      return
    }
    
    if (!bookData.author?.trim()) {
      setError('Введите автора')
      return
    }
    
    if (!pdfUrl) {
      setError('Загрузите PDF файл книги')
      return
    }
    
    if (!coverUrl) {
      setError('Загрузите обложку книги')
      return
    }
    
    setLoading(true)
    setError('')

    try {
      const newBook: Omit<Book, 'id' | 'created_at'> = {
        title: bookData.title!,
        author: bookData.author!,
        description: bookData.description || '',
        genre: bookData.genre || 'programming',
        difficulty: bookData.difficulty || 'beginner',
        year: bookData.year || new Date().getFullYear(),
        language: bookData.language || 'russian',
        pdf_url: pdfUrl,
        cover_url: coverUrl,
        is_published: bookData.is_published !== false
      }

      const createdBook = await createBook(newBook)
      
      if (createdBook) {
        setSuccess(true)
        
        setTimeout(() => {
          setBookData({
            title: '',
            author: '',
            description: '',
            genre: 'programming',
            difficulty: 'beginner',
            year: new Date().getFullYear(),
            language: 'russian',
            is_published: true
          })
          setCoverUrl('')
          setPdfUrl('')
          setSuccess(false)
          
          router.push('/admin')
        }, 2000)
      } else {
        setError('Ошибка при создании книги')
      }
    } catch (err: any) {
      setError(err.message || 'Произошла ошибка')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                href="/admin" 
                className="text-gray-600 hover:text-gray-900 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ← Назад
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">📖 Добавить книгу</h1>
                <p className="text-gray-600">Загрузите новую книгу в библиотеку</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-center gap-2 text-red-700">
                <span>⚠️</span>
                <p>{error}</p>
              </div>
            </div>
          )}
          
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="flex items-center gap-2 text-green-700">
                <span>✅</span>
                <p>Книга успешно добавлена!</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <span>📝</span>
                Основная информация
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Название книги *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={bookData.title}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Введите название"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Автор(ы) *
                  </label>
                  <input
                    type="text"
                    name="author"
                    value={bookData.author}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Имя автора"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Категория
                  </label>
                  <select
                    name="genre"
                    value={bookData.genre}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {GENRES.map(genre => (
                      <option key={genre.value} value={genre.value}>
                        {genre.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Уровень сложности
                  </label>
                  <select
                    name="difficulty"
                    value={bookData.difficulty}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {DIFFICULTIES.map(diff => (
                      <option key={diff.value} value={diff.value}>
                        {diff.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Год издания
                  </label>
                  <input
                    type="number"
                    name="year"
                    value={bookData.year}
                    onChange={handleInputChange}
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Язык
                  </label>
                  <select
                    name="language"
                    value={bookData.language}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Описание
                </label>
                <textarea
                  name="description"
                  value={bookData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Краткое описание книги..."
                />
              </div>
              
              <div className="mt-6 flex items-center">
                <input
                  type="checkbox"
                  name="is_published"
                  checked={bookData.is_published}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  Опубликовать сразу
                </label>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <span>📎</span>
                Файлы книги
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-4">
                    Обложка книги *
                  </h3>
                  <FileUploader
                    type="cover"
                    onUploadComplete={setCoverUrl}
                    onError={(err) => setError(`Ошибка загрузки обложки: ${err}`)}
                    label="Перетащите или нажмите для загрузки"
                  />
                  {coverUrl && (
                    <div className="mt-3 text-sm text-green-600">
                      ✅ Обложка загружена
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-4">
                    PDF файл книги *
                  </h3>
                  <FileUploader
                    type="pdf"
                    onUploadComplete={setPdfUrl}
                    onError={(err) => setError(`Ошибка загрузки PDF: ${err}`)}
                    label="Перетащите или нажмите для загрузки"
                  />
                  {pdfUrl && (
                    <div className="mt-3 text-sm text-green-600">
                      ✅ PDF загружен
                    </div>
                  )}
                </div>
              </div>
              
              {(coverUrl || pdfUrl) && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">
                    Предпросмотр
                  </h3>
                  <div className="flex items-center gap-6">
                    {coverUrl && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Обложка:</p>
                        <img
                          src={coverUrl}
                          alt="Обложка книги"
                          className="w-32 h-48 object-cover rounded-lg shadow"
                        />
                      </div>
                    )}
                    {pdfUrl && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">PDF файл:</p>
                        <a
                          href={pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-colors"
                        >
                          <span>📄</span>
                          Открыть PDF
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4">
              <Link
                href="/admin"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Отмена
              </Link>
              
              <button
                type="submit"
                disabled={loading || !coverUrl || !pdfUrl}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Добавление...
                  </>
                ) : (
                  '✅ Добавить книгу'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}