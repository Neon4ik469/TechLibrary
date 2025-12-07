import Link from 'next/link'
import { Book } from '@/lib/supabaseClient'

interface BookCardMinimalProps {
  book: Book
}

export default function BookCardMinimal({ book }: BookCardMinimalProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:border-blue-300 shadow-sm hover:shadow transition-all duration-300 overflow-hidden">
      <Link href={`/book/${book.id}`} className="block group">
        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
          {book.cover_url ? (
            <img 
              src={book.cover_url} 
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-gray-400 text-center">
                <div className="text-4xl">📚</div>
              </div>
            </div>
          )}
        </div>
      </Link>

      <div className="p-3">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-medium text-gray-800 text-sm line-clamp-2 flex-1">
            {book.title}
          </h3>
        </div>
        
        <div className="text-xs text-gray-500">
          {book.author}
        </div>
      </div>
    </div>
  )
}