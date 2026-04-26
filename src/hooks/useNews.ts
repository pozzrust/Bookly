import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import type { News } from '@/types/database'

export function useNews() {
  const { user } = useAuth()
  const [news, setNews] = useState<News[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  const fetchNews = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('news')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
    setNews(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchNews() }, [fetchNews])

  useEffect(() => {
    if (!user) { setIsAdmin(false); return }
    supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()
      .then(({ data }) => setIsAdmin(data?.is_admin ?? false))
  }, [user])

  const addNews = async (item: Omit<News, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return { error: 'Non authentifié' }
    const { data, error } = await supabase
      .from('news')
      .insert({ ...item, user_id: user.id })
      .select()
      .single()
    if (error) return { error: error.message }
    setNews(prev => [data, ...prev])
    return { data }
  }

  const deleteNews = async (id: string) => {
    const { error } = await supabase.from('news').delete().eq('id', id)
    if (error) return { error: error.message }
    setNews(prev => prev.filter(n => n.id !== id))
    return {}
  }

  return { news, loading, isAdmin, addNews, deleteNews, refetch: fetchNews }
}
