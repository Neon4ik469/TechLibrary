import { supabase } from './supabaseClient'

export interface UploadResult {
  success: boolean
  url: string | null
  error?: string
  fileName?: string
}

export const uploadFile = async (file: File, folder: 'covers' | 'pdfs'): Promise<UploadResult> => {
  try {
    // Определяем бакет в зависимости от типа файла
    const bucket = folder === 'covers' ? 'book-covers' : 'book-files'
    
    // Генерируем уникальное имя файла
    const fileExt = file.name.split('.').pop()
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    
    // Определяем content-type
    const contentType = folder === 'covers' 
      ? file.type 
      : 'application/pdf'
    
    console.log('Uploading file:', {
      bucket,
      fileName,
      contentType,
      size: file.size,
      folder
    })
    
    // Загружаем файл в Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        contentType,
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) {
      console.error('Supabase upload error:', error)
      return {
        success: false,
        url: null,
        error: error.message
      }
    }
    
    // Получаем публичный URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName)
    
    console.log('File uploaded successfully:', publicUrl)
    
    return {
      success: true,
      url: publicUrl,
      fileName: fileName
    }
    
  } catch (error: any) {
    console.error('Error in uploadFile:', error)
    return {
      success: false,
      url: null,
      error: error.message || 'Неизвестная ошибка при загрузке'
    }
  }
}