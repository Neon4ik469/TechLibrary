import { notFound } from 'next/navigation'
import Link from 'next/link'
import Header from '@/component/Header'
import PDFViewer from '@/component/PDFViewer'
import { getBookById } from '@/lib/bookApi'
import { getGenreDisplayName, getDifficultyDisplayName, getLanguageDisplayName } from '@/lib/constants'
import BookActionsClient from '@/component/BookActionsClient'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function BookPage({ params }: PageProps) {
  const { id } = await params
  const book = await getBookById(id)

  if (!book) {
    notFound()
  }

  const pdfUrl = book.pdf_url
  if (!pdfUrl || !pdfUrl.toLowerCase().endsWith('.pdf')) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-6">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4 transition-colors text-sm"
          >
            ← Назад к каталогу
          </Link>
          
          {/* Информация о книге - компактная версия */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="lg:w-1/5">
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg h-48 flex items-center justify-center mb-3 overflow-hidden border border-gray-200 shadow-sm">
                  {book.cover_url ? (
                    <img 
                      src={`${book.cover_url}?t=${Date.now()}`} 
                      alt={book.title}
                      className="h-full w-full object-contain p-1"
                      loading="lazy"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <div className="text-4xl mb-1">📚</div>
                      <div className="text-xs">Нет обложки</div>
                    </div>
                  )}
                </div>
                {/* Теги и мета-информация */}
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                    {getGenreDisplayName(book.genre)}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    book.difficulty === 'beginner' ? 'bg-green-100 text-green-700' :
                    book.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                    book.difficulty === 'advanced' ? 'bg-orange-100 text-orange-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {getDifficultyDisplayName(book.difficulty)}
                  </span>
                </div>
                
                {/* Информация о файле - компактная */}
                <div className="bg-gray-50 p-3 rounded-lg">
                  <h4 className="font-semibold text-gray-700 mb-2 text-sm flex items-center gap-1">
                    <span>📄</span>
                    Информация
                  </h4>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Формат:</span>
                      <span className="text-gray-800 font-medium">PDF</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Язык:</span>
                      <span className="text-gray-800 font-medium">
                        {getLanguageDisplayName(book.language)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Год:</span>
                      <span className="text-gray-800 font-medium">{book.year}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Добавлена:</span>
                      <span className="text-gray-800 font-medium">
                        {new Date(book.created_at).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Информация о книге - основная */}
              <div className="lg:w-3/4">
                <div className="mb-4">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                    {book.title}
                  </h1>
                  <p className="text-lg text-gray-600">
                    Автор: <span className="font-semibold">{book.author}</span>
                  </p>
                </div>
                
                {/* Описание */}
                <div className="mb-5">
                  <h3 className="font-semibold text-gray-800 mb-2 text-lg">Описание</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {book.description || 'Описание отсутствует'}
                  </p>
                </div>
                
                {/* Быстрые действия */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-700 mb-3 text-lg">Доступные действия</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-center px-4 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      ↗️ Открыть в новой вкладке
                    </a>
                    
                    <BookActionsClient pdfUrl={pdfUrl} />
                    
                    <a
                      href={`/admin`}
                      className="block text-center px-4 py-3 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      ⚙️ Редактировать (админ)
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PDF просмотрщик - занимает больше места */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <PDFViewer pdfUrl={pdfUrl} bookTitle={book.title} />
          </div>
        </div>
      </main>
    </div>
  )
}