import { useState, FormEvent } from 'react'
import { useAuth } from '@/hooks/useAuth'

type Mode = 'login' | 'register'

export function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    if (mode === 'login') {
      const { error } = await signIn(email, password)
      if (error) setError(error.message)
    } else {
      if (!username.trim()) return setError('Choisis un nom d\'utilisateur.')
      const { error } = await signUp(email, password, username)
      if (error) setError(error.message)
      else setSuccess('Compte créé ! Vérifie ta boîte mail pour confirmer.')
    }

    setLoading(false)
  }

  const inp: React.CSSProperties = {
    width: '100%',
    padding: '14px 16px',
    borderRadius: 12,
    background: 'rgba(240,230,255,0.05)',
    border: '1px solid rgba(192,132,252,0.2)',
    color: '#f0e6ff',
    fontSize: 15,
    fontFamily: "'DM Sans', sans-serif",
    outline: 'none',
    boxSizing: 'border-box',
  }

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#0d0a1a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      {/* Ambient glow */}
      <div style={{
        position: 'fixed',
        top: '-20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 500,
        height: 500,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>📚</div>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 36,
            color: '#f0e6ff',
            letterSpacing: '-0.02em',
          }}>
            Bookly
          </div>
          <div style={{ fontSize: 14, color: 'rgba(240,230,255,0.4)', marginTop: 4 }}>
            Ta bibliothèque personnelle
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(192,132,252,0.15)',
          borderRadius: 24,
          padding: 32,
        }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: 4,
            background: 'rgba(240,230,255,0.04)',
            borderRadius: 12,
            padding: 4,
            marginBottom: 28,
          }}>
            {(['login', 'register'] as Mode[]).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); setSuccess('') }}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 10,
                  border: 'none',
                  background: mode === m ? 'rgba(192,132,252,0.2)' : 'transparent',
                  color: mode === m ? '#c084fc' : 'rgba(240,230,255,0.4)',
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  fontWeight: mode === m ? 700 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {m === 'login' ? 'Connexion' : 'Inscription'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'register' && (
              <input
                style={inp}
                type="text"
                placeholder="Nom d'utilisateur"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
              />
            )}
            <input
              style={inp}
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
            <input
              style={inp}
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />

            {error && (
              <div style={{
                color: '#f87171',
                fontSize: 13,
                padding: '10px 14px',
                background: 'rgba(248,113,113,0.08)',
                borderRadius: 8,
                border: '1px solid rgba(248,113,113,0.2)',
              }}>
                ⚠ {error}
              </div>
            )}

            {success && (
              <div style={{
                color: '#7de8a0',
                fontSize: 13,
                padding: '10px 14px',
                background: 'rgba(125,232,160,0.08)',
                borderRadius: 8,
                border: '1px solid rgba(125,232,160,0.2)',
              }}>
                ✓ {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 8,
                padding: '14px 0',
                borderRadius: 12,
                border: 'none',
                background: loading
                  ? 'rgba(192,132,252,0.3)'
                  : 'linear-gradient(135deg, #7c3aed, #a855f7)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(168,85,247,0.4)',
                transition: 'all 0.2s',
              }}
            >
              {loading ? 'Chargement…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
