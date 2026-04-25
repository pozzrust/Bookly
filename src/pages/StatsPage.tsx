// StatsPage — à compléter avec Recharts
import { useBooks } from '@/hooks/useBooks'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export function StatsPage() {
  const { getStats } = useBooks()
  const stats = getStats()

  const statCards = [
    { label: 'Livres lus',    value: stats.read,       color: '#7de8a0', icon: '✅' },
    { label: 'En cours',      value: stats.reading,    color: '#c084fc', icon: '📖' },
    { label: 'À lire',        value: stats.toRead,     color: 'rgba(240,230,255,0.5)', icon: '🔖' },
    { label: 'Note moyenne',  value: stats.avgRating || '—', color: '#fbbf24', icon: '⭐' },
  ]

  const genreData = Object.entries(stats.genreDistribution)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([genre, count]) => ({ genre, count }))

  return (
    <div style={{ padding: '20px 16px', maxWidth: 680, margin: '0 auto' }}>
      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 28, color: '#f0e6ff',
        margin: '0 0 24px',
      }}>
        Statistiques
      </h1>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
        {statCards.map(card => (
          <div key={card.label} style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(192,132,252,0.1)',
            borderRadius: 16,
            padding: '18px 16px',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{card.icon}</div>
            <div style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 28,
              color: card.color,
              fontWeight: 700,
            }}>
              {card.value}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.4)', marginTop: 2 }}>
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Pages lues */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(192,132,252,0.1)',
        borderRadius: 16,
        padding: '18px 16px',
        marginBottom: 20,
      }}>
        <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.4)', marginBottom: 8 }}>
          PAGES LUES
        </div>
        <div style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 32,
          color: '#f0e6ff',
        }}>
          {stats.pagesRead.toLocaleString('fr-FR')}
        </div>
        <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.3)', marginTop: 4 }}>
          sur {stats.totalPages.toLocaleString('fr-FR')} pages au total
        </div>
      </div>

      {/* Activité mensuelle */}
      {stats.monthlyActivity.some(m => m.count > 0) && (
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(192,132,252,0.1)',
          borderRadius: 16,
          padding: '18px 16px',
          marginBottom: 20,
        }}>
          <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.4)', marginBottom: 16 }}>
            LIVRES TERMINÉS — 6 DERNIERS MOIS
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={stats.monthlyActivity} barSize={24}>
              <XAxis dataKey="month" tick={{ fill: 'rgba(240,230,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: '#1a0d3a', border: '1px solid rgba(192,132,252,0.3)', borderRadius: 8 }}
                labelStyle={{ color: '#f0e6ff' }}
                itemStyle={{ color: '#c084fc' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {stats.monthlyActivity.map((_, i) => (
                  <Cell key={i} fill={i === stats.monthlyActivity.length - 1 ? '#c084fc' : 'rgba(192,132,252,0.3)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Genres */}
      {genreData.length > 0 && (
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(192,132,252,0.1)',
          borderRadius: 16,
          padding: '18px 16px',
        }}>
          <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.4)', marginBottom: 16 }}>
            TOP GENRES
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {genreData.map(({ genre, count }) => (
              <div key={genre}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: '#f0e6ff' }}>
                  <span>{genre}</span>
                  <span style={{ color: 'rgba(240,230,255,0.4)' }}>{count} livre{count > 1 ? 's' : ''}</span>
                </div>
                <div style={{ height: 4, borderRadius: 2, background: 'rgba(240,230,255,0.08)' }}>
                  <div style={{
                    height: '100%',
                    borderRadius: 2,
                    background: 'linear-gradient(90deg, #7c3aed, #c084fc)',
                    width: `${(count / genreData[0].count) * 100}%`,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
