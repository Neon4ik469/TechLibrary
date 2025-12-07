import { supabase, Book } from './supabaseClient'

// Кэш для часто запрашиваемых данных
const cache = {
  books: [] as Book[],
  timestamp: 0,
  genres: [] as string[],
  difficulties: [] as string[],
}

const CACHE_TTL = 30000 // 30 секунд кэша
const PAGE_SIZE = 12 // Книг на страницу

// Вспомогательный тип для частичных данных
type BookPreview = Pick<Book, 
  'id' | 'title' | 'author' | 'description' | 'genre' | 
  'difficulty' | 'cover_url' | 'year' | 'created_at' | 'is_published'
>

// Оптимизированная функция получения книг
export async function getAllBooks(forceRefresh = false): Promise<Book[]> {
  // Используем кэш если не принудительное обновление
  if (!forceRefresh && cache.books.length > 0 && Date.now() - cache.timestamp < CACHE_TTL) {
    console.log('📦 Используем кэшированные книги')
    return cache.books
  }

  try {
    console.time('⏱️ getAllBooks query')
    
    // Запрашиваем ВСЕ необходимые поля для типа Book
    const { data, error } = await supabase
      .from('books')
      .select('id, title, author, description, genre, difficulty, cover_url, year, language, pdf_url, created_at, is_published')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(50) // Лимит для начальной загрузки

    console.timeEnd('⏱️ getAllBooks query')

    if (error) throw error
    
    cache.books = data || []
    cache.timestamp = Date.now()
    
    return cache.books
  } catch (error) {
    console.error('Error in getAllBooks:', error)
    return cache.books // Возвращаем кэш при ошибке
  }
}

// Пагинация для больших наборов данных
export async function getBooksPaginated(page = 1): Promise<{
  books: Book[]
  hasMore: boolean
  total: number
}> {
  try {
    const from = (page - 1) * PAGE_SIZE
    const to = from + PAGE_SIZE - 1

    // Получаем общее количество одним запросом
    const { count, error: countError } = await supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .eq('is_published', true)

    if (countError) throw countError

    // Получаем страницу данных с ВСЕМИ полями
    const { data, error } = await supabase
      .from('books')
      .select('id, title, author, description, genre, difficulty, cover_url, year, language, pdf_url, created_at, is_published')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) throw error

    return {
      books: data || [],
      hasMore: (count || 0) > to + 1,
      total: count || 0
    }
  } catch (error) {
    console.error('Error in getBooksPaginated:', error)
    return { books: [], hasMore: false, total: 0 }
  }
}

// Оптимизированный поиск с лимитом
export async function searchBooks(query: string): Promise<Book[]> {
  if (!query.trim()) return getAllBooks()

  try {
    console.time(`🔍 Search query: ${query}`)
    
    // Используем ILIKE с ограничением результатов, включаем ВСЕ поля
    const { data, error } = await supabase
      .from('books')
      .select('id, title, author, description, genre, difficulty, cover_url, year, language, pdf_url, created_at, is_published')
      .or(`title.ilike.%${query}%,author.ilike.%${query}%`)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(20) // Ограничиваем результаты поиска

    console.timeEnd(`🔍 Search query: ${query}`)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error in searchBooks:', error)
    return []
  }
}

// Батчинг запросов для начальной загрузки
export async function getInitialData() {
  try {
    console.time('🚀 Полная загрузка данных')
    
    // Загружаем все параллельно
    const [books, genres, difficulties] = await Promise.all([
      getAllBooks(),
      getGenres(),
      getDifficulties()
    ])
    
    console.timeEnd('🚀 Полная загрузка данных')
    
    return { books, genres, difficulties }
  } catch (error) {
    console.error('Error in getInitialData:', error)
    return { books: [], genres: [], difficulties: [] }
  }
}

// Кэшированные жанры
// Кэшированные жанры - исправленная версия
export async function getGenres(forceRefresh = false): Promise<string[]> {
  if (!forceRefresh && cache.genres.length > 0) {
    return cache.genres
  }

  try {
    const { data, error } = await supabase
      .from('books')
      .select('genre')
      .eq('is_published', true)

    if (error) throw error

    // Используем filter и indexOf вместо Set для совместимости
    const genres: string[] = []
    const seen: Record<string, boolean> = {}
    
    data?.forEach(item => {
      if (item.genre && !seen[item.genre]) {
        seen[item.genre] = true
        genres.push(item.genre)
      }
    })
    
    cache.genres = genres.sort()
    return cache.genres
  } catch (error) {
    console.error('Error in getGenres:', error)
    return cache.genres
  }
}


// Кэшированные сложности - исправленная версия
export async function getDifficulties(forceRefresh = false): Promise<string[]> {
  if (!forceRefresh && cache.difficulties.length > 0) {
    return cache.difficulties
  }

  try {
    const { data, error } = await supabase
      .from('books')
      .select('difficulty')
      .eq('is_published', true)

    if (error) throw error

    // Используем filter и indexOf вместо Set
    const difficulties: string[] = []
    const seen: Record<string, boolean> = {}
    
    data?.forEach(item => {
      if (item.difficulty && !seen[item.difficulty]) {
        seen[item.difficulty] = true
        difficulties.push(item.difficulty)
      }
    })
    
    cache.difficulties = difficulties.sort()
    return cache.difficulties
  } catch (error) {
    console.error('Error in getDifficulties:', error)
    return cache.difficulties
  }
}
// Остальные функции исправлены для работы с полным Book
export async function getAllBooksAdmin(): Promise<Book[]> {
  try {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error in getAllBooksAdmin:', error)
    return []
  }
}

export async function getBookById(id: string): Promise<Book | null> {
  try {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error in getBookById:', error)
    return null
  }
}

// Обновленная getFilteredBooks - возвращает полные Book
export async function getFilteredBooks(filters: {
  genre?: string;
  difficulty?: string;
}): Promise<Book[]> {
  try {
    let query = supabase
      .from('books')
      .select('id, title, author, description, genre, difficulty, cover_url, year, language, pdf_url, created_at, is_published')
      .eq('is_published', true)

    if (filters.genre) query = query.eq('genre', filters.genre)
    if (filters.difficulty) query = query.eq('difficulty', filters.difficulty)

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error in getFilteredBooks:', error)
    return []
  }
}

export async function createBook(bookData: Omit<Book, 'id' | 'created_at'>): Promise<Book | null> {
  try {
    const { data, error } = await supabase
      .from('books')
      .insert([bookData])
      .select()
      .single()

    if (error) throw error
    // Инвалидируем кэш при добавлении новой книги
    cache.timestamp = 0
    return data
  } catch (error) {
    console.error('Error in createBook:', error)
    return null
  }
}

export async function updateBook(
  id: string, 
  updates: Partial<Book>
): Promise<Book | null> {
  try {
    const { data, error } = await supabase
      .from('books')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    // Инвалидируем кэш при обновлении
    cache.timestamp = 0
    return data
  } catch (error) {
    console.error('Error in updateBook:', error)
    return null
  }
}

export async function deleteBook(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('books')
      .delete()
      .eq('id', id)

    if (error) throw error
    // Инвалидируем кэш при удалении
    cache.timestamp = 0
    return true
  } catch (error) {
    console.error('Error in deleteBook:', error)
    return false
  }
}

export async function toggleBookPublish(id: string, isPublished: boolean): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('books')
      .update({ is_published: isPublished })
      .eq('id', id)

    if (error) {
      console.error('Error in toggleBookPublish:', error)
      return false
    }
    
    // Инвалидируем кэш при изменении статуса
    cache.timestamp = 0
    return true
  } catch (error) {
    console.error('Error in toggleBookPublish:', error)
    return false
  }
}

// Создаем функцию для получения превью (если нужно для некоторых компонентов)
export async function getBooksPreview(): Promise<BookPreview[]> {
  try {
    const { data, error } = await supabase
      .from('books')
      .select('id, title, author, description, genre, difficulty, cover_url, year, created_at, is_published')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error in getBooksPreview:', error)
    return []
  }
}