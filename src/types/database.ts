// ─── Types métier ──────────────────────────────────────────────────────────────

export type BookStatus = 'read' | 'reading' | 'to-read'

export interface Book {
  id: string
  user_id: string
  title: string
  author: string
  genre: string
  status: BookStatus
  current_page: number
  total_pages: number
  rating: number                  // 0–5
  cover_url: string | null
  color: string                   // fallback couleur si pas de couverture
  shelf: number                   // numéro d'étagère virtuelle
  is_wishlist: boolean
  started_at: string | null       // ISO date
  finished_at: string | null      // ISO date
  created_at: string
  updated_at: string
}

export interface Quote {
  id: string
  book_id: string
  user_id: string
  content: string
  page: number | null
  created_at: string
}

export interface Review {
  id: string
  book_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
}

export interface ReadingSession {
  id: string
  book_id: string
  user_id: string
  pages_read: number
  date: string                    // ISO date YYYY-MM-DD
  created_at: string
}

export interface Profile {
  id: string                      // = auth.users.id
  username: string
  avatar_url: string | null
  reading_goal: number            // livres/an
  created_at: string
}

// ─── Types Supabase Database (utilisés par le client typé) ────────────────────

export interface Database {
  public: {
    Tables: {
      books: {
        Row: Book
        Insert: Omit<Book, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Book, 'id' | 'user_id' | 'created_at'>>
      }
      quotes: {
        Row: Quote
        Insert: Omit<Quote, 'id' | 'created_at'>
        Update: Partial<Omit<Quote, 'id' | 'user_id' | 'created_at'>>
      }
      reviews: {
        Row: Review
        Insert: Omit<Review, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Review, 'id' | 'user_id' | 'created_at'>>
      }
      reading_sessions: {
        Row: ReadingSession
        Insert: Omit<ReadingSession, 'id' | 'created_at'>
        Update: never
      }
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      book_status: BookStatus
    }
  }
}

// ─── Types utilitaires ────────────────────────────────────────────────────────

export interface BookStats {
  total: number
  read: number
  reading: number
  toRead: number
  avgRating: number
  totalPages: number
  pagesRead: number
  genreDistribution: Record<string, number>
  monthlyActivity: { month: string; count: number }[]
}
