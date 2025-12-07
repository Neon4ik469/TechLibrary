'use client'

import { useState, useEffect, useRef } from 'react'

interface PDFViewerProps {
  pdfUrl: string
  bookTitle?: string
}

export default function PDFViewer({ pdfUrl, bookTitle = 'Книга' }: PDFViewerProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [scale, setScale] = useState(1)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    setLoading(true)
    setError('')
    
    if (!pdfUrl.toLowerCase().endsWith('.pdf')) {
      setError('Файл не является PDF документом')
      setLoading(false)
      return
    }
    
    fetch(pdfUrl, { method: 'HEAD' })
      .then(response => {
        if (!response.ok) {
          throw new Error('Файл не найден или недоступен')
        }
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [pdfUrl])

  const downloadPDF = () => {
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = `${bookTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const printPDF = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow?.print()
    }
  }

  const increaseScale = () => setScale(prev => Math.min(prev + 0.1, 2))
  const decreaseScale = () => setScale(prev => Math.max(prev - 0.1, 0.5))

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-xl">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Загрузка книги...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-xl p-8">
        <div className="text-5xl mb-4">📄</div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Ошибка загрузки</h3>
        <p className="text-gray-600 mb-6 text-center">{error}</p>
        <div className="space-x-4">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            Попробовать открыть в новой вкладке
          </a>
          <button
            onClick={downloadPDF}
            className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Скачать PDF
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gray-800 text-white p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="text-sm font-medium">
            {bookTitle}
          </div>
          
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={decreaseScale}
              disabled={scale <= 0.5}
              className="p-2 hover:bg-gray-700 rounded disabled:opacity-50"
              title="Уменьшить"
            >
              🔍-
            </button>
            <span className="text-sm">{Math.round(scale * 100)}%</span>
            <button
              onClick={increaseScale}
              disabled={scale >= 2}
              className="p-2 hover:bg-gray-700 rounded disabled:opacity-50"
              title="Увеличить"
            >
              🔍+
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
        
          <button
            onClick={printPDF}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-sm"
            title="Печать"
          >
            🖨️ Печать
          </button>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors text-sm"
            title="Открыть в новой вкладке"
          >
            ↗️ Новая вкладка
          </a>
        </div>
      </div>
      
      <div className="relative" style={{ height: 'calc(100vh - 300px)', minHeight: '600px' }}>
        <iframe
          ref={iframeRef}
          src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0&view=fitH`}
          className="w-full h-full border-0"
          title={`PDF: ${bookTitle}`}
          style={{ transform: `scale(${scale})`, transformOrigin: '0 0' }}
        />
      </div>
    </div>
  )
}