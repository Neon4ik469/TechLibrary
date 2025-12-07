import Link from 'next/link'

export default function Header() {
  return (
    <div className="bg-gradient-blue-purple text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-4xl">📚</div>
            <div>
              <h1 className="text-2xl font-bold">TechLibrary</h1>
              <p className="text-sm opacity-90">Ваша цифровая техническая библиотека</p>
            </div>
          </div>
          <nav>
            <Link 
              href="/admin" 
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
            >
              🔐 Админка
            </Link>
          </nav>
        </div>
      </div>
    </div>
  )
}