import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface Book {
  id: string
  title: string
  author: string
  description: string
  genre: string
  difficulty: string
  year: number
  language: string
  pdf_url: string
  cover_url: string | null
  created_at: string
  is_published: boolean
}