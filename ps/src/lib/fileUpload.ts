import { supabase } from './supabaseClient'

export interface UploadResult {
  success: boolean
  url: string | null
  error?: string
  fileName?: string
  fileSize?: number
}

export const ALLOWED_COVER_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const ALLOWED_PDF_TYPES = ['application/pdf']
export const MAX_COVER_SIZE = 5 * 1024 * 1024 // 5MB
export const MAX_PDF_SIZE = 50 * 1024 * 1024 // 50MB

export function validateFile(file: File, type: 'cover' | 'pdf'): { isValid: boolean; error?: string } {
  const maxSize = type === 'cover' ? MAX_COVER_SIZE : MAX_PDF_SIZE
  const allowedTypes = type === 'cover' ? ALLOWED_COVER_TYPES : ALLOWED_PDF_TYPES
  
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `Файл слишком большой. Максимальный размер: ${maxSize / (1024 * 1024)}MB`
    }
  }
  
  if (!allowedTypes.includes(file.type)) {
    const allowedExtensions = allowedTypes.map(t => t.split('/')[1]).join(', ')
    return {
      isValid: false,
      error: `Неправильный формат файла. Разрешены: ${allowedExtensions}`
    }
  }
  
  return { isValid: true }
}

function generateFileName(file: File, prefix: string = ''): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  const extension = file.name.split('.').pop() || file.type.split('/')[1]
  const safeName = file.name
    .replace(/[^a-zA-Z0-9а-яА-ЯёЁ\s.-]/g, '')
    .replace(/\s+/g, '_')
    .toLowerCase()
    
  return `${prefix}${safeName.split('.')[0]}_${timestamp}_${random}.${extension}`
}

export async function uploadToSupabase(
  file: File, 
  bucket: 'book-covers' | 'book-files'
): Promise<UploadResult> {
  try {
    const validation = validateFile(file, bucket === 'book-covers' ? 'cover' : 'pdf')
    if (!validation.isValid) {
      return {
        success: false,
        url: null,
        error: validation.error
      }
    }
    
    const fileName = generateFileName(file, bucket === 'book-covers' ? 'cover_' : 'book_')
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type
      })
    
    if (error) {
      console.error('Upload error:', error)
      return {
        success: false,
        url: null,
        error: error.message
      }
    }
    
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName)
    
    return {
      success: true,
      url: publicUrl,
      fileName: fileName,
      fileSize: file.size
    }
    
  } catch (error: any) {
    console.error('Upload failed:', error)
    return {
      success: false,
      url: null,
      error: error.message || 'Неизвестная ошибка при загрузке'
    }
  }
}

export async function deleteFromSupabase(
  fileName: string,
  bucket: 'book-covers' | 'book-files'
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([fileName])
    
    if (error) {
      console.error('Delete error:', error)
      return false
    }
    
    return true
  } catch (error) {
    console.error('Delete failed:', error)
    return false
  }
}