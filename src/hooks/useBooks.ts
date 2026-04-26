import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import type { Book, BookStats } from '@/types/database'

export function useBooks() {
  const { user } = useAuth()
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ── Fetch tous les livres de l'utilisateur ────────────────────────────────
  const fetchBooks = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setBooks(data ?? [])
    }
    setLoading(false)
  }, [user])

  useEffect(() => { fetchBooks() }, [fetchBooks])

  // ── Ajouter un livre ──────────────────────────────────────────────────────
  const addBook = async (book: Omit<Book, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return { error: 'Non authentifié' }

    const { data, error } = await supabase
      .from('books')
      .insert({ ...book, user_id: user.id })
      .select()
      .single()

    if (error) return { error: error.message }
    setBooks(prev => [data, ...prev])
    return { data }
  }

  // ── Mettre à jour un livre ────────────────────────────────────────────────
  const updateBook = async (id: string, updates: Partial<Book>) => {
    const { data, error } = await supabase
      .from('books')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) return { error: error.message }
    setBooks(prev => prev.map(b => b.id === id ? data : b))
    return { data }
  }

  // ── Supprimer un livre ────────────────────────────────────────────────────
  const deleteBook = async (id: string) => {
    const { error } = await supabase.from('books').delete().eq('id', id)
    if (error) return { error: error.message }
    setBooks(prev => prev.filter(b => b.id !== id))
    return {}
  }

  // ── Mettre à jour la progression ─────────────────────────────────────────
  const updateProgress = async (id: string, currentPage: number) => {
    const book = books.find(b => b.id === id)
    if (!book) return

    const pagesRead = currentPage - book.current_page
    const updates: Partial<Book> = { current_page: currentPage }

    // Auto-passage au statut "lu" si page = total
    if (currentPage >= book.total_pages && book.status !== 'read') {
      updates.status = 'read'
      updates.finished_at = new Date().toISOString()
    }
    // Auto-passage à "en cours" si on commence
    if (currentPage > 0 && book.status === 'to-read') {
      updates.status = 'reading'
      updates.started_at = new Date().toISOString()
    }

    const result = await updateBook(id, updates)

    // Enregistre une session de lecture si des pages ont été lues
    if (pagesRead > 0 && user) {
      await supabase.from('reading_sessions').insert({
        book_id: id,
        user_id: user.id,
        pages_read: pagesRead,
        date: new Date().toISOString().split('T')[0],
      })
    }

    return result
  }

  // ── Statistiques calculées côté client ───────────────────────────────────
  const getStats = (): BookStats => {
    const readBooks = books.filter(b => b.status === 'read' && !b.is_wishlist)
    const avgRating = readBooks.length
      ? readBooks.reduce((acc, b) => acc + b.rating, 0) / readBooks.filter(b => b.rating > 0).length
      : 0

    const genreDistribution = books.reduce<Record<string, number>>((acc, b) => {
      if (!b.is_wishlist) acc[b.genre] = (acc[b.genre] ?? 0) + 1
      return acc
    }, {})

    // Activité mensuelle sur 6 mois
    const monthlyActivity = Array.from({ length: 6 }, (_, i) => {
      const d = new Date()
      d.setMonth(d.getMonth() - (5 - i))
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const label = d.toLocaleDateString('fr-FR', { month: 'short' })
      const count = books.filter(b => b.finished_at?.startsWith(monthKey)).length
      return { month: label, count }
    })

    return {
      total: books.filter(b => !b.is_wishlist).length,
      read: books.filter(b => b.status === 'read' && !b.is_wishlist).length,
      reading: books.filter(b => b.status === 'reading').length,
      toRead: books.filter(b => b.status === 'to-read' && !b.is_wishlist).length,
      avgRating: Math.round(avgRating * 10) / 10,
      totalPages: books.reduce((acc, b) => acc + (b.total_pages ?? 0), 0),
      pagesRead: books.reduce((acc, b) => acc + (b.current_page ?? 0), 0),
      genreDistribution,
      monthlyActivity,
    }
  }

  return { books, loading, error, addBook, updateBook, deleteBook, updateProgress, getStats, refetch: fetchBooks }
}
