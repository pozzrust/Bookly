import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import type { ReadingSession } from '@/types/database'

export function useReadingSessions() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<ReadingSession[]>([])
  const [loading, setLoading] = useState(false)

  const fetchSessions = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('reading_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true })
    setSessions(data ?? [])
    setLoading(false)
  }, [user])

  const addSession = async (bookId: string, pagesRead: number, date: string) => {
    if (!user || pagesRead <= 0) return
    const { data, error } = await supabase
      .from('reading_sessions')
      .insert({ book_id: bookId, user_id: user.id, pages_read: pagesRead, date })
      .select()
      .single()
    if (!error && data) setSessions(prev => [...prev, data])
    return { data, error }
  }

  return { sessions, loading, fetchSessions, addSession }
}
