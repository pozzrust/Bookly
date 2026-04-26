import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import type { Review } from '@/types/database'

export function useReview(bookId: string) {
  const { user } = useAuth()
  const [review, setReview] = useState<Review | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchReview = useCallback(async () => {
    if (!user || !bookId) return
    setLoading(true)
    const { data } = await supabase
      .from('reviews')
      .select('*')
      .eq('book_id', bookId)
      .eq('user_id', user.id)
      .maybeSingle()
    setReview(data ?? null)
    setLoading(false)
  }, [user, bookId])

  const saveReview = async (content: string) => {
    if (!user) return { error: 'Non authentifié' }
    if (review) {
      const { data, error } = await supabase
        .from('reviews')
        .update({ content, updated_at: new Date().toISOString() })
        .eq('id', review.id)
        .select()
        .single()
      if (!error && data) setReview(data)
      return { data, error }
    }
    const { data, error } = await supabase
      .from('reviews')
      .insert({ book_id: bookId, user_id: user.id, content })
      .select()
      .single()
    if (!error && data) setReview(data)
    return { data, error }
  }

  const deleteReview = async () => {
    if (!review) return
    const { error } = await supabase.from('reviews').delete().eq('id', review.id)
    if (!error) setReview(null)
    return { error }
  }

  return { review, loading, fetchReview, saveReview, deleteReview }
}
