import { useState, useEffect, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, CartesianGrid, PieChart, Pie, AreaChart, Area,
} from 'recharts'
import { useBooks } from '@/hooks/useBooks'
import { useReadingSessions } from '@/hooks/useReadingSessions'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { ReadingSession, Book } from '@/types/database'

type Period = 'week' | 'month' | 'year' | 'all'

const PERIOD_LABELS: Record<Period, string> = {
  week: 'Cette semaine',
  month: 'Ce mois',
  year: 'Cette année',
  all: 'Tout le temps',
}

const GENRE_COLORS = ['#c084fc', '#a855f7', '#7c3aed', '#6d28d9', '#818cf8', '#38bdf8']

// ── Helpers ───────────────────────────────────────────────────

function filterByPeriod(sessions: ReadingSession[], period: Period): ReadingSession[] {
  const now = new Date()
  return sessions.filter(s => {
    const d = new Date(s.date)
    if (period === 'week') { const c = new Date(now); c.setDate(c.getDate() - 7); return d >= c }
    if (period === 'month') { const c = new Date(now); c.setDate(c.getDate() - 30); return d >= c }
    if (period === 'year') return d.getFullYear() === now.getFullYear()
    return true
  })
}

function calcStreak(sessions: ReadingSession[]): number {
  const days = new Set(sessions.map(s => s.date))
  let streak = 0
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (true) {
    const key = d.toISOString().split('T')[0]
    if (!days.has(key)) break
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

function build30DayChart(sessions: ReadingSession[]) {
  const now = new Date()
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (29 - i))
    const key = d.toISOString().split('T')[0]
    const day = sessions.filter(s => s.date === key)
    return {
      label: i % 5 === 0 ? `${d.getDate()}/${d.getMonth() + 1}` : '',
      pages: day.reduce((a, s) => a + s.pages_read, 0),
      minutes: day.reduce((a, s) => a + (s.duration_minutes ?? 0), 0),
    }
  })
}

function buildMonthlyBooksChart(books: Book[]) {
  const year = new Date().getFullYear()
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
  return months.map((label, i) => {
    const key = `${year}-${String(i + 1).padStart(2, '0')}`
    return { label, count: books.filter(b => b.finished_at?.startsWith(key)).length }
  })
}

function favAuthor(books: Book[]): { author: string; count: number } | null {
  const read = books.filter(b => b.status === 'read')
  if (read.length === 0) return null
  const counts: Record<string, number> = {}
  for (const b of read) counts[b.author] = (counts[b.author] ?? 0) + 1
  const [author, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  return { author, count }
}

function favBook(books: Book[], sessions: ReadingSession[]): { book: Book; sessions: number } | null {
  if (sessions.length === 0) return null
  const counts: Record<string, number> = {}
  for (const s of sessions) counts[s.book_id] = (counts[s.book_id] ?? 0) + 1
  const [bookId, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  const book = books.find(b => b.id === bookId)
  return book ? { book, sessions: count } : null
}

// ── Tooltip ───────────────────────────────────────────────────

function Tip({ active, payload, label, unit }: {
  active?: boolean; payload?: { value: number }[]; label?: string; unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#1a0d3a', border: '1px solid rgba(192,132,252,0.3)',
      borderRadius: 10, padding: '8px 14px',
    }}>
      <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.5)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 14, color: '#c084fc', fontWeight: 700 }}>
        {payload[0].value} {unit ?? ''}
      </div>
    </div>
  )
}

// ── Section wrapper ───────────────────────────────────────────

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(192,132,252,0.1)',
      borderRadius: 18, padding: '20px 18px', ...style,
    }}>
      {children}
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 10, color: 'rgba(240,230,255,0.38)', textTransform: 'uppercase',
      letterSpacing: '0.12em', fontWeight: 700, marginBottom: 16,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {children}
    </div>
  )
}

function EmptyChart({ height }: { height: number }) {
  return (
    <div style={{
      height, display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'rgba(240,230,255,0.18)', fontSize: 13,
      fontFamily: "'Playfair Display', serif", fontStyle: 'italic',
    }}>
      Pas encore de données
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────

export function StatsPage() {
  const { books } = useBooks()
  const { sessions, loading: sessionsLoading, fetchSessions } = useReadingSessions()
  const { user } = useAuth()
  const [period, setPeriod] = useState<Period>('month')
  const [readingGoal, setReadingGoal] = useState(12)

  useEffect(() => { fetchSessions() }, [fetchSessions])

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('reading_goal').eq('id', user.id).single()
      .then(({ data }) => { if (data?.reading_goal) setReadingGoal(data.reading_goal) })
  }, [user])

  const year = new Date().getFullYear()
  const booksReadThisYear = books.filter(b => b.status === 'read' && b.finished_at?.startsWith(String(year)))

  const streak = useMemo(() => calcStreak(sessions), [sessions])

  const pagesThisWeek = useMemo(() => {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7)
    return sessions
      .filter(s => new Date(s.date) >= cutoff)
      .reduce((a, s) => a + s.pages_read, 0)
  }, [sessions])

  const periodSessions = useMemo(() => filterByPeriod(sessions, period), [sessions, period])
  const totalPages = periodSessions.reduce((a, s) => a + s.pages_read, 0)
  const totalSessions = periodSessions.length

  const chart30 = useMemo(() => build30DayChart(sessions), [sessions])
  const monthlyBooks = useMemo(() => buildMonthlyBooksChart(books), [books])

  const genreData = useMemo(() => {
    const dist: Record<string, number> = {}
    for (const b of books.filter(b => !b.is_wishlist)) dist[b.genre] = (dist[b.genre] ?? 0) + 1
    return Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([name, value]) => ({ name, value }))
  }, [books])

  const readingSpeed = useMemo(() => {
    const withDuration = sessions.filter(s => (s.duration_minutes ?? 0) > 0)
    if (withDuration.length === 0) return null
    const totalPg = withDuration.reduce((a, s) => a + s.pages_read, 0)
    const totalMin = withDuration.reduce((a, s) => a + (s.duration_minutes ?? 0), 0)
    return Math.round((totalPg / totalMin) * 60)
  }, [sessions])

  const topAuthor = useMemo(() => favAuthor(books), [books])
  const topBook = useMemo(() => favBook(books, sessions), [books, sessions])

  const goalPct = Math.min(100, Math.round((booksReadThisYear.length / readingGoal) * 100))

  const hasSessions = sessions.length > 0

  return (
    <div style={{ padding: '20px 16px', maxWidth: 760, margin: '0 auto', paddingBottom: 100 }}>

      {/* Header */}
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#f0e6ff', margin: '0 0 20px', letterSpacing: '-0.02em' }}>
        Statistiques
      </h1>

      {/* Hero: résumé rapide */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(168,85,247,0.08))',
        borderRadius: 20, padding: '20px 20px', marginBottom: 16,
        border: '1px solid rgba(192,132,252,0.22)', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -10, fontSize: 130, opacity: 0.04, color: '#c084fc', pointerEvents: 'none' }}>✦</div>
        <div style={{ fontSize: 10, color: 'rgba(240,230,255,0.38)', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 14, fontWeight: 700 }}>
          En bref
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { value: booksReadThisYear.length, label: `Livres ${year}`, color: '#7de8a0' },
            { value: streak > 0 ? `${streak}j` : '—', label: 'Streak', color: '#fbbf24' },
            { value: pagesThisWeek > 0 ? pagesThisWeek.toLocaleString('fr-FR') : '—', label: 'Pages / semaine', color: '#c084fc' },
          ].map(({ value, label, color }) => (
            <div key={label}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color, fontWeight: 700, lineHeight: 1 }}>
                {value}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Objectif annuel */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <SectionLabel>Objectif {year}</SectionLabel>
          <span style={{ fontSize: 12, color: 'rgba(240,230,255,0.4)' }}>
            {booksReadThisYear.length} / {readingGoal} livres
          </span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'rgba(240,230,255,0.06)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 4,
            background: 'linear-gradient(90deg, #7c3aed, #c084fc)',
            width: `${goalPct}%`, transition: 'width 0.6s ease',
            boxShadow: goalPct > 0 ? '0 0 10px rgba(192,132,252,0.4)' : 'none',
          }} />
        </div>
        <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.3)', marginTop: 6 }}>
          {goalPct >= 100
            ? '🎉 Objectif atteint !'
            : `${readingGoal - booksReadThisYear.length} livre${readingGoal - booksReadThisYear.length > 1 ? 's' : ''} restant${readingGoal - booksReadThisYear.length > 1 ? 's' : ''}`}
        </div>
      </Card>

      {/* Period selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['week', 'month', 'year', 'all'] as Period[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            style={{
              padding: '6px 16px', borderRadius: 100, border: '1px solid',
              borderColor: period === p ? '#c084fc' : 'rgba(240,230,255,0.1)',
              background: period === p ? 'rgba(192,132,252,0.15)' : 'transparent',
              color: period === p ? '#c084fc' : 'rgba(240,230,255,0.4)',
              fontSize: 12, fontWeight: period === p ? 700 : 400,
              fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Hero chiffres période */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { value: totalPages.toLocaleString('fr-FR'), label: 'Pages lues', color: '#f0e6ff' },
          { value: totalSessions, label: 'Sessions', color: '#c084fc' },
          { value: filterByPeriod(sessions, period).reduce((a, s) => a + (s.duration_minutes ?? 0), 0) > 0
              ? `${Math.round(filterByPeriod(sessions, period).reduce((a, s) => a + (s.duration_minutes ?? 0), 0) / 60)}h`
              : '—',
            label: 'Temps de lecture', color: '#7de8a0' },
        ].map(({ value, label, color }) => (
          <Card key={label} style={{ padding: '14px 14px' }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color, fontWeight: 700 }}>
              {value}
            </div>
            <div style={{ fontSize: 10, color: 'rgba(240,230,255,0.38)', marginTop: 3 }}>{label}</div>
          </Card>
        ))}
      </div>

      {/* Graphique 30 jours */}
      <Card style={{ marginBottom: 16 }}>
        <SectionLabel>Pages lues — 30 derniers jours</SectionLabel>
        {sessionsLoading ? (
          <EmptyChart height={140} />
        ) : !hasSessions ? (
          <EmptyChart height={140} />
        ) : (
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={chart30} barSize={6} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(240,230,255,0.04)" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: 'rgba(240,230,255,0.3)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis hide allowDecimals={false} />
              <Tooltip content={({ active, payload, label }) => <Tip active={active} payload={payload as { value: number }[]} label={label as string} unit="pages" />} />
              <Bar dataKey="pages" radius={[3, 3, 0, 0]} fill="#7c3aed">
                {chart30.map((_, i) => (
                  <Cell key={i} fill={chart30[i].pages > 0 ? '#c084fc' : 'rgba(192,132,252,0.15)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Livres terminés par mois */}
      <Card style={{ marginBottom: 16 }}>
        <SectionLabel>Livres terminés par mois — {year}</SectionLabel>
        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={monthlyBooks} barSize={14} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fill: 'rgba(240,230,255,0.3)', fontSize: 9 }} axisLine={false} tickLine={false} />
            <YAxis hide allowDecimals={false} />
            <Tooltip content={({ active, payload, label }) => <Tip active={active} payload={payload as { value: number }[]} label={label as string} unit="livres" />} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {monthlyBooks.map((entry, i) => (
                <Cell key={i} fill={entry.count > 0 ? '#7de8a0' : 'rgba(125,232,160,0.12)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Genres + vitesse */}
      <div style={{ display: 'grid', gridTemplateColumns: genreData.length > 0 ? '1fr 1fr' : '1fr', gap: 12, marginBottom: 16, alignItems: 'start' }}>
        {genreData.length > 0 && (
          <Card>
            <SectionLabel>Genres</SectionLabel>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PieChart width={130} height={130}>
                <Pie
                  data={genreData} cx={65} cy={65}
                  innerRadius={38} outerRadius={58}
                  dataKey="value" strokeWidth={0}
                >
                  {genreData.map((_, i) => <Cell key={i} fill={GENRE_COLORS[i % GENRE_COLORS.length]} />)}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0].payload as { name: string; value: number }
                    return (
                      <div style={{ background: '#1a0d3a', border: '1px solid rgba(192,132,252,0.3)', borderRadius: 8, padding: '6px 10px', fontSize: 12, color: '#c084fc' }}>
                        {d.name}: {d.value}
                      </div>
                    )
                  }}
                />
              </PieChart>
            </div>
            <div style={{ marginTop: 8 }}>
              {genreData.slice(0, 4).map(({ name, value }, i) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: GENRE_COLORS[i], flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'rgba(240,230,255,0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{name}</span>
                  <span style={{ fontSize: 11, color: 'rgba(240,230,255,0.35)' }}>{value}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {readingSpeed !== null && (
            <Card>
              <SectionLabel>Vitesse de lecture</SectionLabel>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: '#fbbf24', fontWeight: 700 }}>
                {readingSpeed}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.38)', marginTop: 2 }}>pages / heure</div>
            </Card>
          )}
          <Card>
            <SectionLabel>Collection</SectionLabel>
            {[
              { value: books.filter(b => !b.is_wishlist && b.status === 'read').length, label: 'Lus', color: '#7de8a0' },
              { value: books.filter(b => b.status === 'reading').length, label: 'En cours', color: '#c084fc' },
              { value: books.filter(b => !b.is_wishlist && b.status === 'to-read').length, label: 'À lire', color: 'rgba(240,230,255,0.5)' },
            ].map(({ value, label, color }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'rgba(240,230,255,0.5)' }}>{label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color }}>{value}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>

      {/* Favori */}
      {(topAuthor || topBook) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          {topAuthor && (
            <Card>
              <SectionLabel>Auteur favori</SectionLabel>
              <div style={{
                fontFamily: "'Playfair Display', serif", fontSize: 16, color: '#f0e6ff',
                fontWeight: 600, lineHeight: 1.3, marginBottom: 4,
                overflow: 'hidden', display: '-webkit-box',
                WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
              } as React.CSSProperties}>
                {topAuthor.author}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.38)' }}>
                {topAuthor.count} livre{topAuthor.count > 1 ? 's' : ''} lus
              </div>
            </Card>
          )}
          {topBook && (
            <Card>
              <SectionLabel>Livre le + lu</SectionLabel>
              <div style={{
                fontFamily: "'Playfair Display', serif", fontSize: 15, color: '#f0e6ff',
                fontWeight: 600, lineHeight: 1.3, marginBottom: 4,
                overflow: 'hidden', display: '-webkit-box',
                WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
              } as React.CSSProperties}>
                {topBook.book.title}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.38)' }}>
                {topBook.sessions} session{topBook.sessions > 1 ? 's' : ''}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Activité horaire */}
      <Card>
        <SectionLabel>Heures de lecture préférées</SectionLabel>
        {!hasSessions ? (
          <EmptyChart height={80} />
        ) : (
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart
              data={Array.from({ length: 24 }, (_, h) => ({
                label: h % 4 === 0 ? `${h}h` : '',
                sessions: sessions.filter(s => new Date(s.created_at).getHours() === h).length,
              }))}
              margin={{ top: 4, right: 0, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c084fc" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fill: 'rgba(240,230,255,0.3)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Area type="monotone" dataKey="sessions" stroke="#c084fc" strokeWidth={2} fill="url(#hoursGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  )
}
