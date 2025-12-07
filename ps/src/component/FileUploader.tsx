'use client'

import { useState, useRef } from 'react'
import { uploadToSupabase, validateFile, ALLOWED_COVER_TYPES, ALLOWED_PDF_TYPES } from '@/lib/fileUpload'

interface FileUploaderProps {
  type: 'cover' | 'pdf'
  onUploadComplete: (url: string) => void
  onError?: (error: string) => void
  label?: string
}

export default function FileUploader({
  type,
  onUploadComplete,
  onError,
  label
}: FileUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [fileInfo, setFileInfo] = useState<{
    name: string
    size: string
    type: string
  } | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropZoneRef = useRef<HTMLDivElement>(null)

  const allowedTypes = type === 'cover' ? ALLOWED_COVER_TYPES : ALLOWED_PDF_TYPES
  const maxSize = type === 'cover' ? 5 : 50 // MB
  const accept = allowedTypes.join(',')

  const handleFileSelect = async (file: File) => {
    const validation = validateFile(file, type)
    if (!validation.isValid) {
      onError?.(validation.error || 'Неверный файл')
      return
    }

    setFileInfo({
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      type: file.type
    })

    if (type === 'cover') {
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }

    setUploading(true)
    setProgress(0)

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 100)

    try {
      const bucket = type === 'cover' ? 'book-covers' : 'book-files'
      const result = await uploadToSupabase(file, bucket)
      
      clearInterval(progressInterval)
      setProgress(100)
      
      if (result.success && result.url) {
        onUploadComplete(result.url)
        setTimeout(() => {
          setUploading(false)
          setProgress(0)
        }, 500)
      } else {
        onError?.(result.error || 'Ошибка загрузки')
        setUploading(false)
        setProgress(0)
      }
    } catch (error: any) {
      clearInterval(progressInterval)
      onError?.(error.message || 'Неизвестная ошибка')
      setUploading(false)
      setProgress(0)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const fileTypeDescription = type === 'cover' 
    ? 'JPG, PNG, WebP (до 5MB)' 
    : 'PDF (до 50MB)'

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div
        ref={dropZoneRef}
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
          transition-all duration-300
          ${dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }
          ${uploading ? 'pointer-events-none opacity-80' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        
        {uploading ? (
          <div className="space-y-4">
            <div className="relative">
              <div className="w-16 h-16 mx-auto border-4 border-gray-200 rounded-full"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-700">Загрузка...</p>
              <p className="text-xs text-gray-500">{fileInfo?.name}</p>
              
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{progress}%</p>
            </div>
          </div>
        ) : previewUrl && type === 'cover' ? (
          <div className="space-y-4">
            <div className="relative mx-auto w-32 h-40 overflow-hidden rounded-lg border border-gray-200">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
            {fileInfo && (
              <div className="text-xs text-gray-600">
                <p>{fileInfo.name}</p>
                <p>{fileInfo.size}</p>
              </div>
            )}
            <p className="text-sm text-blue-600 hover:text-blue-800">
              Выбрать другой файл
            </p>
          </div>
        ) : fileInfo && type === 'pdf' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center w-16 h-16 mx-auto bg-red-100 rounded-xl">
              <span className="text-3xl">📄</span>
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-700">{fileInfo.name}</p>
              <p className="text-gray-500">{fileInfo.size}</p>
            </div>
            <p className="text-sm text-blue-600 hover:text-blue-800">
              Выбрать другой файл
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-center w-16 h-16 mx-auto bg-gray-100 rounded-xl">
              {type === 'cover' ? (
                <span className="text-3xl">🖼️</span>
              ) : (
                <span className="text-3xl">📄</span>
              )}
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-700">
                {type === 'cover' ? 'Загрузите обложку' : 'Загрузите PDF файл'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {fileTypeDescription}
              </p>
            </div>
            
            <div className="text-xs text-gray-500">
              <p>Нажмите или перетащите файл</p>
            </div>
            
            {dragActive && (
              <div className="absolute inset-0 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <p className="text-blue-600 font-medium">Отпустите для загрузки</p>
              </div>
            )}
          </div>
        )}
      </div>
      
      {!uploading && !fileInfo && (
        <p className="text-xs text-gray-500 mt-2 text-center">
          {type === 'cover' 
            ? 'Рекомендуемый размер: 400×600px' 
            : 'Поддерживается только PDF формат'
          }
        </p>
      )}
    </div>
  )
}