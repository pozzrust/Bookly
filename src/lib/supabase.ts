import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

// ⚠️ Remplace ces valeurs par celles de ton projet Supabase
// Dashboard → Settings → API
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY manquantes dans .env')
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY)
