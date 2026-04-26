import { useState } from 'react'
import { useNews } from '@/hooks/useNews'
import type { NewsCategory } from '@/types/database'

const CATEGORIES: { value: NewsCategory; label: string; icon: string; color: string }[] = [
  { value: 'sortie',       label: 'Nouvelle sortie', icon: '📖', color: '#38bdf8' },
  { value: 'auteur',       label: 'Auteur·ice',      icon: '✍️', color: '#fbbf24' },
  { value: 'coup_de_coeur', label: 'Coup de cœur',   icon: '💜', color: '#f472b6' },
  { value: 'evenement',    label: 'Événement',       icon: '🎪', color: '#34d399' },
]

interface FormState {
  title: string
  content: string
  cover_url: string
  author_name: string
  category: NewsCategory
}

export function AddNewsModal({ onClose }: { onClose: () => void }) {
  const { addNews } = useNews()
  const [form, setForm] = useState<FormState>({
    title: '',
    content: '',
    cover_url: '',
    author_name: '',
    category: 'sortie',
  })
  const [err, setErr] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.title.trim()) return setErr('Le titre est requis.')
    if (!form.content.trim()) return setErr('Le contenu est requis.')
    setSubmitting(true)
    const result = await addNews({
      title: form.title.trim(),
      content: form.content.trim(),
      cover_url: form.cover_url.trim() || null,
      author_name: form.author_name.trim() || null,
      category: form.category,
      status: 'published',
      published_at: new Date().toISOString(),
    })
    setSubmitting(false)
    if (result?.error) return setErr(result.error)
    onClose()
  }

  const inp: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 10,
    background: 'rgba(240,230,255,0.05)',
    border: '1px solid rgba(240,230,255,0.1)',
    color: '#f0e6ff',
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    outline: 'none',
    boxSizing: 'border-box',
  }
  const lbl: React.CSSProperties = {
    fontSize: 11,
    color: 'rgba(240,230,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: 6,
    display: 'block',
    fontWeight: 600,
  }

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(8,4,20,0.85)',
        backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, animation: 'fadeIn 0.2s ease',
      }}
    >
      <div style={{
        background: '#12082a',
        border: '1px solid rgba(192,132,252,0.2)',
        borderRadius: 24,
        width: 'min(560px, 100%)',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 40px 80px rgba(0,0,0,0.8)',
        scrollbarWidth: 'none',
        padding: 32,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#f0e6ff' }}>
            Nouvelle actualité
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(240,230,255,0.06)', border: 'none', borderRadius: 100,
              width: 36, height: 36, cursor: 'pointer', color: 'rgba(240,230,255,0.5)',
              fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Catégorie */}
          <div>
            <label style={lbl}>Catégorie</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {CATEGORIES.map(c => (
                <button
                  key={c.value}
                  onClick={() => set('category', c.value)}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 10,
                    border: `1px solid ${form.category === c.value ? c.color : 'rgba(240,230,255,0.1)'}`,
                    background: form.category === c.value ? c.color + '1a' : 'transparent',
                    color: form.category === c.value ? c.color : 'rgba(240,230,255,0.4)',
                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                    fontFamily: "'DM Sans', sans-serif",
                    display: 'flex', alignItems: 'center', gap: 6,
                    transition: 'all 0.15s',
                  }}
                >
                  <span>{c.icon}</span>{c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Titre */}
          <div>
            <label style={lbl}>Titre *</label>
            <input
              autoFocus
              style={inp}
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="Ex : Sortie de La Tempête des Rois"
            />
          </div>

          {/* Auteur·ice concerné·e */}
          <div>
            <label style={lbl}>Auteur·ice concerné·e</label>
            <input
              style={inp}
              value={form.author_name}
              onChange={e => set('author_name', e.target.value)}
              placeholder="Ex : Sarah J. Maas"
            />
          </div>

          {/* Couverture */}
          <div>
            <label style={lbl}>Image de couverture (URL)</label>
            <input
              style={inp}
              value={form.cover_url}
              onChange={e => set('cover_url', e.target.value)}
              placeholder="https://…"
              type="url"
            />
            {form.cover_url && (
              <div style={{
                marginTop: 8, borderRadius: 10, overflow: 'hidden',
                height: 120, background: 'rgba(240,230,255,0.04)',
              }}>
                <img
                  src={form.cover_url}
                  alt="Aperçu"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                />
              </div>
            )}
          </div>

          {/* Contenu */}
          <div>
            <label style={lbl}>Contenu *</label>
            <textarea
              style={{ ...inp, minHeight: 120, resize: 'vertical', lineHeight: 1.6 }}
              value={form.content}
              onChange={e => set('content', e.target.value)}
              placeholder="Décris l'actualité…"
            />
          </div>

          {err && (
            <div style={{ color: '#f87171', fontSize: 13 }}>⚠ {err}</div>
          )}

          <button
            onClick={submit}
            disabled={submitting}
            style={{
              width: '100%', padding: '13px 0', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              color: '#fff', fontSize: 15, fontWeight: 700,
              fontFamily: "'DM Sans', sans-serif",
              cursor: submitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 20px rgba(168,85,247,0.4)',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Publication…' : 'Publier'}
          </button>
        </div>
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
    </div>
  )
}
