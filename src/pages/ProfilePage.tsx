import { useAuth } from '@/hooks/useAuth'
import { useBooks } from '@/hooks/useBooks'

export function ProfilePage() {
  const { user, signOut } = useAuth()
  const { getStats } = useBooks()
  const stats = getStats()

  const goalProgress = Math.min(100, Math.round((stats.read / 12) * 100))

  return (
    <div style={{ padding: '20px 16px', maxWidth: 680, margin: '0 auto' }}>
      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 28, color: '#f0e6ff',
        margin: '0 0 28px',
      }}>
        Profil
      </h1>

      {/* User card */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(192,132,252,0.15)',
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}>
        <div style={{
          width: 56, height: 56,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #7c3aed, #c084fc)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 24,
          flexShrink: 0,
        }}>
          📚
        </div>
        <div>
          <div style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 16,
            fontWeight: 700,
            color: '#f0e6ff',
          }}>
            {user?.user_metadata?.username ?? 'Lecteur'}
          </div>
          <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.4)', marginTop: 2 }}>
            {user?.email}
          </div>
        </div>
      </div>

      {/* Objectif annuel */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(192,132,252,0.1)',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 12,
          fontSize: 13,
          color: '#f0e6ff',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          <span>Objectif annuel</span>
          <span style={{ color: '#c084fc', fontWeight: 700 }}>
            {stats.read} / 12 livres
          </span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'rgba(240,230,255,0.08)' }}>
          <div style={{
            height: '100%',
            borderRadius: 4,
            background: 'linear-gradient(90deg, #7c3aed, #c084fc)',
            width: `${goalProgress}%`,
            transition: 'width 0.5s ease',
            boxShadow: '0 0 12px rgba(192,132,252,0.4)',
          }} />
        </div>
        <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.3)', marginTop: 8 }}>
          {goalProgress >= 100
            ? '🎉 Objectif atteint !'
            : `${100 - goalProgress}% restant`
          }
        </div>
      </div>

      {/* Sign out */}
      <button
        onClick={signOut}
        style={{
          width: '100%',
          padding: '14px 0',
          borderRadius: 12,
          border: '1px solid rgba(239,68,68,0.3)',
          background: 'rgba(239,68,68,0.06)',
          color: 'rgba(239,68,68,0.8)',
          fontSize: 15,
          fontWeight: 600,
          fontFamily: "'DM Sans', sans-serif",
          cursor: 'pointer',
        }}
      >
        Se déconnecter
      </button>
    </div>
  )
}
