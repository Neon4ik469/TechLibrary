'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Book } from '@/lib/supabaseClient'
import { getAllBooksAdmin, deleteBook, toggleBookPublish, createBook } from '@/lib/bookApi'
import { uploadFile } from '@/lib/storage'
import { GENRES, DIFFICULTIES } from '@/lib/constants'

export default function AdminPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [password, setPassword] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    description: '',
    genre: 'programming',
    difficulty: 'beginner',
    pdf_url: '',
    cover_url: '',
    is_published: true
  })

  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [pdfFile, setPdfFile] = useState<File | null>(null)

  const ADMIN_PASSWORD = 'admin123'

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth')
    if (auth === 'true') {
      setAuthenticated(true)
      loadBooks()
    }
  }, [])

  const loadBooks = async () => {
    try {
      setLoading(true)
      const booksData = await getAllBooksAdmin()
      setBooks(booksData)
    } catch (error) {
      console.error('Ошибка загрузки книг:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true)
      localStorage.setItem('admin_auth', 'true')
      loadBooks()
    } else {
      alert('Неверный пароль!')
    }
  }

  const handleLogout = () => {
    setAuthenticated(false)
    localStorage.removeItem('admin_auth')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setNewBook(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'pdf') => {
    if (e.target.files && e.target.files[0]) {
      if (type === 'cover') {
        setCoverImage(e.target.files[0])
      } else {
        setPdfFile(e.target.files[0])
      }
    }
  }

 const handleAddBook = async (e: React.FormEvent) => {
  e.preventDefault()
  
  if (!newBook.title || !newBook.author) {
    alert('Заполните обязательные поля: название и автор')
    return
  }

  // Проверяем наличие PDF файла
  if (!pdfFile && !newBook.pdf_url) {
    alert('Необходимо загрузить PDF файл или указать ссылку')
    return
  }

  setUploading(true)

  try {
    let coverUrl = newBook.cover_url
    let pdfUrl = newBook.pdf_url

    // Загружаем обложку, если есть файл
    if (coverImage) {
      console.log('Uploading cover image...')
      const result = await uploadFile(coverImage, 'covers')
      if (result.success && result.url) {
        coverUrl = result.url
        console.log('Cover uploaded:', coverUrl)
      } else {
        alert(`Ошибка загрузки обложки: ${result.error}`)
        setUploading(false)
        return
      }
    }

    // Загружаем PDF, если есть файл
    if (pdfFile) {
      console.log('Uploading PDF file...')
      const result = await uploadFile(pdfFile, 'pdfs')
      if (result.success && result.url) {
        pdfUrl = result.url
        console.log('PDF uploaded:', pdfUrl)
      } else {
        alert(`Ошибка загрузки PDF: ${result.error}`)
        setUploading(false)
        return
      }
    }

    // Проверяем, что есть URL для PDF
    if (!pdfUrl) {
      alert('Необходимо загрузить PDF файл или указать ссылку')
      setUploading(false)
      return
    }

    // Создаем объект книги
    const bookData = {
      title: newBook.title,
      author: newBook.author,
      description: newBook.description || '',
      genre: newBook.genre,
      difficulty: newBook.difficulty,
      year: new Date().getFullYear(),
      language: 'russian',
      pdf_url: pdfUrl,
      cover_url: coverUrl || null,
      is_published: newBook.is_published
    }

    console.log('Creating book with data:', bookData)

    // Создаем книгу в базе данных
    const createdBook = await createBook(bookData)
    
    if (createdBook) {
      console.log('Book created successfully:', createdBook)
      
      // Обновляем список книг
      setBooks([createdBook, ...books])
      
      // Сбрасываем форму
      setNewBook({
        title: '',
        author: '',
        description: '',
        genre: 'programming',
        difficulty: 'beginner',
        pdf_url: '',
        cover_url: '',
        is_published: true
      })
      setCoverImage(null)
      setPdfFile(null)
      setShowAddForm(false)
      
      alert('Книга успешно добавлена!')
    } else {
      alert('Ошибка при создании книги в базе данных')
    }
  } catch (error: any) {
    console.error('Ошибка добавления книги:', error)
    alert(`Произошла ошибка: ${error.message}`)
  } finally {
    setUploading(false)
  }
}

  const handleDeleteBook = async (id: string, title: string) => {
    if (!confirm(`Удалить книгу "${title}"?`)) return
    
    try {
      const success = await deleteBook(id)
      if (success) {
        setBooks(books.filter(book => book.id !== id))
        alert('Книга удалена!')
      }
    } catch (error) {
      console.error('Ошибка удаления:', error)
      alert('Ошибка удаления книги')
    }
  }

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
  const newStatus = !currentStatus
  
  console.log('Toggling publish for book:', {
    id,
    currentStatus,
    newStatus
  })
  
  try {
    setLoading(true) // Показываем индикатор загрузки
    
    const success = await toggleBookPublish(id, newStatus)
    
    if (success) {
      console.log('Update successful, updating UI...')
      
      // Обновляем локальное состояние
      setBooks(books.map(book => 
        book.id === id ? { 
          ...book, 
          is_published: newStatus 
        } : book
      ))
      
      // Показываем уведомление
      alert(`Статус книги изменен: ${newStatus ? '✅ Опубликована' : '❌ Скрыта'}`)
    } else {
      console.error('Failed to update book status')
      alert('Ошибка при изменении статуса')
    }
  } catch (error) {
    console.error('Error in handleTogglePublish:', error)
    alert('Произошла ошибка при изменении статуса')
  } finally {
    setLoading(false)
  }
}

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🔐</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Админ-панель
            </h1>
            <p className="text-gray-600">
              Введите пароль для доступа
            </p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Пароль администратора"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-lg font-semibold transition-all duration-300"
            >
              Войти
            </button>
            
            <div className="text-center">
              <Link 
                href="/"
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                ← Вернуться на главную
              </Link>
            </div>
            
            <div className="text-center text-xs text-gray-500 mt-4">
              <p>Демо-пароль: <code className="bg-gray-100 px-2 py-1 rounded">admin123</code></p>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-2xl hover:text-blue-600 transition-colors">
                ←
              </Link>
              <h1 className="text-2xl font-bold text-gray-800">
                📚 Управление библиотекой
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {showAddForm ? '✖️ Отмена' : '➕ Добавить книгу'}
              </button>
              
              <button
                onClick={loadBooks}
                className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                🔄 Обновить
              </button>
              
              <button
                onClick={handleLogout}
                className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {books.length}
            </div>
            <div className="text-gray-600">Всего книг</div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {books.filter(b => b.is_published).length}
            </div>
            <div className="text-gray-600">Опубликовано</div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-3xl font-bold text-yellow-600 mb-2">
              {books.filter(b => !b.is_published).length}
            </div>
            <div className="text-gray-600">Скрыто</div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {new Date().toLocaleDateString('ru-RU')}
            </div>
            <div className="text-gray-600">Сегодня</div>
          </div>
        </div>

        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              📖 Добавить новую книгу
            </h2>
            
            <form onSubmit={handleAddBook} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Название книги *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={newBook.title}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Введите название книги"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Автор *
                    </label>
                    <input
                      type="text"
                      name="author"
                      value={newBook.author}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Введите автора"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Описание
                    </label>
                    <textarea
                      name="description"
                      value={newBook.description}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Краткое описание книги"
                      rows={3}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Категория
                    </label>
                    <select
                      name="genre"
                      value={newBook.genre}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                      value={newBook.difficulty}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {DIFFICULTIES.map(difficulty => (
                        <option key={difficulty.value} value={difficulty.value}>
                          {difficulty.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="is_published"
                      checked={newBook.is_published}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      Опубликовать сразу
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-800 mb-4">Файлы</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Обложка книги (JPG/PNG)
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) => handleFileChange(e, 'cover')}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      {coverImage && (
                        <span className="text-sm text-green-600">
                          ✓ Выбран файл: {coverImage.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Или укажите URL обложки:
                    </p>
                    <input
                      type="text"
                      name="cover_url"
                      value={newBook.cover_url}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://example.com/cover.jpg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PDF файл книги *
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => handleFileChange(e, 'pdf')}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      {pdfFile && (
                        <span className="text-sm text-green-600">
                          ✓ Выбран файл: {pdfFile.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Или укажите URL PDF:
                    </p>
                    <input
                      type="text"
                      name="pdf_url"
                      value={newBook.pdf_url}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://example.com/book.pdf"
                      required={!pdfFile}
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                  disabled={uploading}
                >
                  Отмена
                </button>
                
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {uploading ? (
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
        )}

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Список книг
            </h2>
            <span className="text-sm text-gray-500">
              Всего: {books.length} книг
            </span>
          </div>
          
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Загрузка книг...</p>
            </div>
          ) : books.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-5xl mb-4">📚</div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">
                Библиотека пуста
              </h3>
              <p className="text-gray-600 mb-4">
                Добавьте первую книгу в библиотеку
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                ➕ Добавить первую книгу
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Название
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Автор
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Категория
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Статус
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Добавлена
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {books.map((book) => (
                    <tr key={book.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {book.cover_url && (
                            <img 
                              src={book.cover_url} 
                              alt={book.title}
                              className="h-10 w-10 object-cover rounded mr-3"
                            />
                          )}
                          <div>
                            <div className="font-medium text-gray-900">
                              {book.title}
                            </div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {book.description.substring(0, 50)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {book.author}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                          {book.genre}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleTogglePublish(book.id, book.is_published)}
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            book.is_published
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {book.is_published ? '✅ Опубликована' : '❌ Скрыта'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(book.created_at).toLocaleDateString('ru-RU')}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => window.open(book.pdf_url, '_blank')}
                            className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                            title="Открыть PDF"
                          >
                            📄
                          </button>
                          <button
                            onClick={() => {
                              alert('Редактирование в разработке')
                            }}
                            className="text-yellow-600 hover:text-yellow-900 p-1 hover:bg-yellow-50 rounded"
                            title="Редактировать"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteBook(book.id, book.title)}
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                            title="Удалить книгу"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">📋 Инструкция</h3>
          <ul className="text-sm text-blue-700 space-y-1 list-disc pl-5">
            <li>Для добавления книги нажмите кнопку "➕ Добавить книгу"</li>
            <li>Заполните все обязательные поля (помечены *)</li>
            <li>Можно загрузить файлы или указать ссылки на них</li>
            <li>После добавления книга появится в таблице выше</li>
            <li>Можно скрыть книгу от пользователей, нажав на статус "✅ Опубликована"</li>
          </ul>
        </div>
      </div>
    </div>
  )
}