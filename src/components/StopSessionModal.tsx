import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import type { Book } from '@/types/database'

function fmt(s: number) {
  const m = Math.floor(s / 60), sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

interface Props {
  book: Book
  elapsedSeconds: number
  onDone: () => void
  onCancel: () => void
}

export function StopSessionModal({ book, elapsedSeconds, onDone, onCancel }: Props) {
  const { user } = useAuth()
  const [pages, setPages] = useState('')
  const [saving, setSaving] = useState(false)

  const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60))

  const handleSave = async () => {
    const p = parseInt(pages, 10)
    if (!user || isNaN(p) || p < 0) return
    setSaving(true)
    await supabase.from('reading_sessions').insert({
      book_id: book.id,
      user_id: user.id,
      pages_read: p,
      duration_minutes: durationMinutes,
      date: new Date().toISOString().split('T')[0],
    })
    setSaving(false)
    onDone()
  }

  const inp: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12,
    background: 'rgba(240,230,255,0.05)', border: '1px solid rgba(192,132,252,0.3)',
    color: '#f0e6ff', fontSize: 22, fontFamily: "'DM Sans', sans-serif",
    outline: 'none', boxSizing: 'border-box', textAlign: 'center',
  }

  return (
    <div
      onClick={e => e.target === e.currentTarget && onCancel()}
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: 'rgba(8,4,20,0.9)', backdropFilter: 'blur(16px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <div style={{
        background: '#12082a', border: '1px solid rgba(192,132,252,0.25)',
        borderRadius: 24, width: 'min(380px, 100%)', padding: 32,
        boxShadow: '0 40px 80px rgba(0,0,0,0.8)',
        animation: 'slideUp 0.2s ease',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✦</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#f0e6ff', marginBottom: 6 }}>
            Bonne session !
          </div>
          <div style={{ fontSize: 13, color: 'rgba(240,230,255,0.4)' }}>
            <span style={{ color: '#c084fc', fontWeight: 600 }}>{fmt(elapsedSeconds)}</span>
            {' '}de lecture · {book.title}
          </div>
        </div>

        <div style={{ fontSize: 13, color: 'rgba(240,230,255,0.5)', textAlign: 'center', marginBottom: 12 }}>
          Combien de pages as-tu lues ?
        </div>
        <input
          autoFocus
          type="number"
          min={0}
          placeholder="42"
          value={pages}
          onChange={e => setPages(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && pages !== '' && handleSave()}
          style={inp}
        />

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button
            onClick={onCancel}
            style={{
              flex: 1, padding: '12px 0', borderRadius: 12,
              border: '1px solid rgba(240,230,255,0.1)', background: 'transparent',
              color: 'rgba(240,230,255,0.4)', fontFamily: "'DM Sans', sans-serif",
              fontSize: 14, cursor: 'pointer',
            }}
          >
            Ignorer
          </button>
          <button
            onClick={handleSave}
            disabled={saving || pages === ''}
            style={{
              flex: 2, padding: '12px 0', borderRadius: 12, border: 'none',
              background: pages === '' ? 'rgba(124,58,237,0.3)' : 'linear-gradient(135deg, #7c3aed, #a855f7)',
              color: '#fff', fontFamily: "'DM Sans', sans-serif",
              fontSize: 14, fontWeight: 700,
              cursor: saving || pages === '' ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>
      <style>{`@keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:none; } }`}</style>
    </div>
  )
}
