import { useState, useEffect } from 'react'
import { useBooks } from '@/hooks/useBooks'
import { searchBooks, mapCategory, BookSearchError } from '@/lib/googleBooks'
import type { BookSearchResult } from '@/lib/googleBooks'
import type { BookStatus } from '@/types/database'

const GENRES = ['YA', 'Romance', 'Romance YA', 'Fantasy YA', 'Fantasy Romance', 'Thriller', 'Classique', 'Manga', 'Autre']
const COLORS = ['#7c3aed', '#a83242', '#1a5276', '#2d6a4f', '#b5470a', '#566573', '#16657a', '#7b241c', '#4a6fa5', '#2c2c3e', '#6d2b8f', '#1e5631']

const STATUS_LABELS: Record<BookStatus, string> = {
  'to-read': 'À lire',
  'reading': 'En cours',
  'read': 'Lu ✓',
}
const STATUS_COLORS: Record<BookStatus, string> = {
  'to-read': 'rgba(240,230,255,0.4)',
  'reading': '#c084fc',
  'read': '#7de8a0',
}

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)]
}

interface FormState {
  title: string
  author: string
  genre: string
  status: BookStatus
  is_wishlist: boolean
  current_page: number
  total_pages: number
  shelf: number
  color: string
  cover_url: string | null
  rating: number
}

interface AddBookModalProps {
  onClose: () => void
  defaultWishlist?: boolean
}

export function AddBookModal({ onClose, defaultWishlist = false }: AddBookModalProps) {
  const { addBook } = useBooks()
  const [step, setStep] = useState<'search' | 'form'>('search')
  const [titleQuery, setTitleQuery] = useState('')
  const [authorQuery, setAuthorQuery] = useState('')
  const [results, setResults] = useState<BookSearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchErrorKind, setSearchErrorKind] = useState<'network' | 'api' | 'empty' | 'unknown' | null>(null)
  const [selectedResult, setSelectedResult] = useState<BookSearchResult | null>(null)
  const [form, setForm] = useState<FormState>({
    title: '',
    author: '',
    genre: 'Romance YA',
    status: 'to-read',
    is_wishlist: defaultWishlist,
    current_page: 0,
    total_pages: 0,
    shelf: 1,
    color: randomColor(),
    cover_url: null,
    rating: 0,
  })
  const [err, setErr] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  useEffect(() => {
    const t = titleQuery.trim()
    const a = authorQuery.trim()
    if (t.length < 3 && a.length < 3) {
      setResults([])
      setSearching(false)
      setSearchError(null)
      setSearchErrorKind(null)
      return
    }
    setSearching(true)
    setSearchError(null)
    setSearchErrorKind(null)
    const timer = setTimeout(async () => {
      try {
        const r = await searchBooks(t, a || undefined)
        setResults(r)
        setSearchError(null)
        setSearchErrorKind(null)
      } catch (e) {
        setResults([])
        if (e instanceof BookSearchError) {
          setSearchError(e.message)
          setSearchErrorKind(e.kind)
        } else {
          setSearchError('Une erreur inattendue est survenue. Saisissez le livre manuellement.')
          setSearchErrorKind('unknown')
        }
      }
      setSearching(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [titleQuery, authorQuery])

  const selectResult = (r: BookSearchResult) => {
    setSelectedResult(r)
    setForm(f => ({
      ...f,
      title: r.title,
      author: r.authors.join(', '),
      genre: mapCategory(r.categories),
      total_pages: r.pageCount || 0,
      cover_url: r.coverUrl,
    }))
    setErr('')
    setStep('form')
  }

  const goManual = () => {
    setSelectedResult(null)
    setForm(f => ({ ...f, title: titleQuery.trim(), author: authorQuery.trim(), total_pages: 0, cover_url: null }))
    setErr('')
    setStep('form')
  }

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.title.trim()) return setErr('Le titre est requis.')
    if (!form.author.trim()) return setErr("L'auteur est requis.")
    if (!form.is_wishlist && !selectedResult && form.total_pages < 1) return setErr('Nombre de pages invalide.')
    setSubmitting(true)
    const result = await addBook({
      title: form.title.trim(),
      author: form.author.trim(),
      genre: form.genre,
      status: form.status,
      is_wishlist: form.is_wishlist,
      current_page: Number(form.current_page),
      total_pages: Number(form.total_pages),
      shelf: form.shelf,
      color: form.color,
      cover_url: form.cover_url,
      rating: form.rating,
      started_at: null,
      finished_at: null,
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
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(8,4,20,0.85)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        animation: 'fadeIn 0.2s ease',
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
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {step === 'form' && (
              <button
                onClick={() => { setStep('search'); setErr('') }}
                title="Retour"
                style={{
                  background: 'rgba(240,230,255,0.06)',
                  border: 'none',
                  borderRadius: 100,
                  width: 32,
                  height: 32,
                  cursor: 'pointer',
                  color: 'rgba(240,230,255,0.6)',
                  fontSize: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ←
              </button>
            )}
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#f0e6ff' }}>
              {step === 'search' ? 'Ajouter un livre' : selectedResult ? 'Confirmer l\'ajout' : 'Saisie manuelle'}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(240,230,255,0.06)',
              border: 'none',
              borderRadius: 100,
              width: 36,
              height: 36,
              cursor: 'pointer',
              color: 'rgba(240,230,255,0.5)',
              fontSize: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {step === 'search' ? (
          // ── Étape 1 : Recherche ───────────────────────────────────────────
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              autoFocus
              type="text"
              placeholder="Titre ou ISBN…"
              value={titleQuery}
              onChange={e => setTitleQuery(e.target.value)}
              style={{
                ...inp,
                fontSize: 15,
                padding: '12px 16px',
                borderRadius: 12,
                border: '1px solid rgba(192,132,252,0.35)',
              }}
            />
            <input
              type="text"
              placeholder="Auteur (optionnel)"
              value={authorQuery}
              onChange={e => setAuthorQuery(e.target.value)}
              style={{
                ...inp,
                fontSize: 14,
                padding: '10px 16px',
                borderRadius: 12,
                border: '1px solid rgba(240,230,255,0.12)',
              }}
            />

            {searching && (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'rgba(240,230,255,0.35)', fontSize: 13 }}>
                Recherche en cours…
              </div>
            )}

            {!searching && results.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {results.map(r => (
                  <button
                    key={r.id}
                    onClick={() => selectResult(r)}
                    style={{
                      display: 'flex',
                      gap: 14,
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: '1px solid rgba(240,230,255,0.06)',
                      background: 'rgba(240,230,255,0.03)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s, border-color 0.15s',
                    }}
                    onMouseEnter={e => {
                      const el = e.currentTarget as HTMLButtonElement
                      el.style.background = 'rgba(192,132,252,0.08)'
                      el.style.borderColor = 'rgba(192,132,252,0.25)'
                    }}
                    onMouseLeave={e => {
                      const el = e.currentTarget as HTMLButtonElement
                      el.style.background = 'rgba(240,230,255,0.03)'
                      el.style.borderColor = 'rgba(240,230,255,0.06)'
                    }}
                  >
                    <div style={{
                      width: 38,
                      height: 56,
                      borderRadius: 4,
                      flexShrink: 0,
                      overflow: 'hidden',
                      background: '#3b2175',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                    }}>
                      {r.coverUrl && (
                        <img src={r.coverUrl} alt={r.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#f0e6ff',
                        fontFamily: "'DM Sans', sans-serif",
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        marginBottom: 3,
                      }}>
                        {r.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.5)', marginBottom: 3 }}>
                        {r.authors.join(', ') || 'Auteur inconnu'}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.28)', display: 'flex', gap: 10 }}>
                        {r.publishedDate && <span>{r.publishedDate.slice(0, 4)}</span>}
                        {r.pageCount > 0 && <span>{r.pageCount} p.</span>}
                        {r.categories.length > 0 && <span>{mapCategory(r.categories)}</span>}
                      </div>
                    </div>
                    <span style={{ color: 'rgba(240,230,255,0.2)', fontSize: 20, flexShrink: 0 }}>›</span>
                  </button>
                ))}
              </div>
            )}

            {!searching && searchError && (
              <div style={{
                padding: '12px 16px',
                borderRadius: 10,
                background: searchErrorKind === 'empty'
                  ? 'transparent'
                  : 'rgba(248,113,113,0.08)',
                border: searchErrorKind === 'empty'
                  ? 'none'
                  : '1px solid rgba(248,113,113,0.2)',
                color: searchErrorKind === 'empty'
                  ? 'rgba(240,230,255,0.3)'
                  : '#f87171',
                fontSize: 13,
                textAlign: searchErrorKind === 'empty' ? 'center' : 'left',
              }}>
                {searchErrorKind !== 'empty' && '⚠ '}{searchError}
              </div>
            )}

            <button
              onClick={goManual}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(240,230,255,0.3)',
                fontSize: 13,
                cursor: 'pointer',
                padding: '10px 0 0',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
                fontFamily: "'DM Sans', sans-serif",
                alignSelf: 'center',
              }}
            >
              Saisir manuellement
            </button>
          </div>
        ) : (
          // ── Étape 2 : Formulaire ──────────────────────────────────────────
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {selectedResult ? (
              // Carte pré-remplie depuis Open Library
              <div style={{
                display: 'flex',
                gap: 16,
                padding: 16,
                background: 'rgba(192,132,252,0.06)',
                borderRadius: 14,
                border: '1px solid rgba(192,132,252,0.15)',
              }}>
                <div style={{
                  width: 56,
                  height: 84,
                  borderRadius: 6,
                  flexShrink: 0,
                  overflow: 'hidden',
                  background: form.color,
                  boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                }}>
                  {form.cover_url && (
                    <img src={form.cover_url} alt={form.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: 16,
                    color: '#f0e6ff',
                    marginBottom: 5,
                    lineHeight: 1.3,
                  }}>
                    {form.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(240,230,255,0.55)', marginBottom: 8 }}>
                    {form.author}
                  </div>
                  <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'rgba(240,230,255,0.3)', flexWrap: 'wrap' }}>
                    <span>{form.genre}</span>
                    {form.total_pages > 0 && <span>{form.total_pages} pages</span>}
                    {selectedResult.publishedDate && <span>{selectedResult.publishedDate.slice(0, 4)}</span>}
                  </div>
                </div>
              </div>
            ) : null}

            {selectedResult && (
              // Couleur de dos pour le livre sélectionné via Open Library
              <div>
                <label style={lbl}>Couleur de dos</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {COLORS.map(c => (
                    <div
                      key={c}
                      onClick={() => set('color', c)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        background: c,
                        cursor: 'pointer',
                        outline: form.color === c ? '2px solid #c084fc' : 'none',
                        outlineOffset: 2,
                        transition: 'transform 0.1s',
                        transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {!selectedResult && (
              // Saisie manuelle : champs complets
              <>
                <div>
                  <label style={lbl}>Titre *</label>
                  <input autoFocus style={inp} value={form.title} onChange={e => set('title', e.target.value)} placeholder="Ex: The Cruel Prince" />
                </div>
                <div>
                  <label style={lbl}>Auteur *</label>
                  <input style={inp} value={form.author} onChange={e => set('author', e.target.value)} placeholder="Ex: Holly Black" />
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <label style={lbl}>Genre</label>
                    <select
                      style={{ ...inp, appearance: 'none' } as React.CSSProperties}
                      value={form.genre}
                      onChange={e => set('genre', e.target.value)}
                    >
                      {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={lbl}>Pages totales *</label>
                    <input
                      type="number"
                      style={inp}
                      value={form.total_pages || ''}
                      onChange={e => set('total_pages', Number(e.target.value))}
                      placeholder="350"
                      min={1}
                    />
                  </div>
                </div>
                <div>
                  <label style={lbl}>Couleur de couverture</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {COLORS.map(c => (
                      <div
                        key={c}
                        onClick={() => set('color', c)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: c,
                          cursor: 'pointer',
                          outline: form.color === c ? '2px solid #c084fc' : 'none',
                          outlineOffset: 2,
                          transition: 'transform 0.1s',
                          transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Champs communs */}
            <div>
              <label style={lbl}>Catégorie</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { label: '📚 Ma bibliothèque', val: false, color: '#c084fc' },
                  { label: '✨ Wishlist', val: true, color: '#fbbf24' },
                ].map(({ label, val, color }) => (
                  <button
                    key={String(val)}
                    onClick={() => set('is_wishlist', val)}
                    style={{
                      flex: 1,
                      padding: '9px 0',
                      borderRadius: 10,
                      border: `1px solid ${form.is_wishlist === val ? color : 'rgba(240,230,255,0.1)'}`,
                      background: form.is_wishlist === val ? color + '22' : 'transparent',
                      color: form.is_wishlist === val ? color : 'rgba(240,230,255,0.4)',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {!form.is_wishlist && (
              <div>
                <label style={lbl}>Statut</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['to-read', 'reading', 'read'] as BookStatus[]).map(s => (
                    <button
                      key={s}
                      onClick={() => set('status', s)}
                      style={{
                        flex: 1,
                        padding: '9px 0',
                        borderRadius: 10,
                        border: `1px solid ${form.status === s ? STATUS_COLORS[s] : 'rgba(240,230,255,0.1)'}`,
                        background: form.status === s ? STATUS_COLORS[s] + '18' : 'transparent',
                        color: form.status === s ? STATUS_COLORS[s] : 'rgba(240,230,255,0.4)',
                        cursor: 'pointer',
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={lbl}>Étagère</label>
                <select
                  style={{ ...inp, appearance: 'none' } as React.CSSProperties}
                  value={form.shelf}
                  onChange={e => set('shelf', Number(e.target.value))}
                >
                  {[1, 2, 3].map(n => <option key={n} value={n}>Étagère {n}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={lbl}>Note initiale</label>
                <div style={{ display: 'flex', gap: 2, paddingTop: 10 }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => set('rating', form.rating === star ? 0 : star)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 20,
                        padding: '0 2px',
                        color: star <= form.rating ? '#fbbf24' : 'rgba(240,230,255,0.18)',
                        transition: 'transform 0.1s',
                        lineHeight: 1,
                      }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.25)' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = '' }}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {err && (
              <div style={{ color: '#f87171', fontSize: 13 }}>⚠ {err}</div>
            )}

            <button
              onClick={submit}
              disabled={submitting}
              style={{
                width: '100%',
                marginTop: 8,
                padding: '13px 0',
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                cursor: submitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 20px rgba(168,85,247,0.4)',
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? 'Ajout en cours…' : 'Ajouter à ma bibliothèque'}
            </button>
          </div>
        )}
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
    </div>
  )
}
