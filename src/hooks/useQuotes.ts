import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import type { Quote } from '@/types/database'

export function useQuotes(bookId: string) {
  const { user } = useAuth()
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(false)

  const fetchQuotes = useCallback(async () => {
    if (!user || !bookId) return
    setLoading(true)
    const { data } = await supabase
      .from('quotes')
      .select('*')
      .eq('book_id', bookId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setQuotes(data ?? [])
    setLoading(false)
  }, [user, bookId])

  const addQuote = async (content: string, page: number | null) => {
    if (!user) return { error: 'Non authentifié' }
    const { data, error } = await supabase
      .from('quotes')
      .insert({ book_id: bookId, user_id: user.id, content, page })
      .select()
      .single()
    if (!error && data) setQuotes(prev => [data, ...prev])
    return { data, error }
  }

  const deleteQuote = async (id: string) => {
    const { error } = await supabase.from('quotes').delete().eq('id', id)
    if (!error) setQuotes(prev => prev.filter(q => q.id !== id))
    return { error }
  }

  return { quotes, loading, fetchQuotes, addQuote, deleteQuote }
}
