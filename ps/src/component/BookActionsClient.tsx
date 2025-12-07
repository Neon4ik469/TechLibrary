'use client'

interface BookActionsClientProps {
  pdfUrl: string
}

export default function BookActionsClient({ pdfUrl }: BookActionsClientProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <button
      onClick={handlePrint}
      className="w-full px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
    >
      🖨️ Печать книги
    </button>
  )
}