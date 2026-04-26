import { useState, useEffect, useRef } from 'react'
import { BookCover } from './BookCover'
import { StarRating } from './StarRating'
import { StatusBadge, STATUS_COLORS, STATUS_LABELS } from './StatusBadge'
import { useQuotes } from '@/hooks/useQuotes'
import { useReview } from '@/hooks/useReview'
import type { Book, BookStatus } from '@/types/database'

// ── Chrono helpers ─────────────────────────────────────────────

interface TimerState {
  totalSeconds: number
  activeSince: number | null
}

function loadTimer(bookId: string): TimerState {
  try {
    const raw = localStorage.getItem(`bookly_timer_${bookId}`)
    if (raw) return JSON.parse(raw) as TimerState
  } catch {}
  return { totalSeconds: 0, activeSince: null }
}

function saveTimer(bookId: string, state: TimerState) {
  try {
    localStorage.setItem(`bookly_timer_${bookId}`, JSON.stringify(state))
  } catch {}
}

function fmtClock(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function fmtDuration(seconds: number): string {
  if (!seconds || seconds < 1) return '0m'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  if (m > 0) return `${m}m ${String(Math.floor(seconds % 60)).padStart(2, '0')}s`
  return `${Math.floor(seconds % 60)}s`
}

// ── ChronoSection ─────────────────────────────────────────────

function ChronoSection({ bookId }: { bookId: string }) {
  const [timer, setTimer] = useState<TimerState>(() => loadTimer(bookId))
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const elapsed = timer.activeSince
    ? timer.totalSeconds + Math.floor((Date.now() - timer.activeSince) / 1000)
    : timer.totalSeconds

  useEffect(() => {
    if (!timer.activeSince) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => setTimer(t => ({ ...t })), 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [timer.activeSince])

  const toggle = () => {
    setTimer(prev => {
      const next: TimerState = prev.activeSince
        ? {
            totalSeconds: prev.totalSeconds + Math.floor((Date.now() - prev.activeSince) / 1000),
            activeSince: null,
          }
        : { totalSeconds: prev.totalSeconds, activeSince: Date.now() }
      saveTimer(bookId, next)
      return next
    })
  }

  const reset = () => {
    if (!confirm('Remettre à zéro le temps de lecture de ce livre ?')) return
    const next: TimerState = { totalSeconds: 0, activeSince: null }
    saveTimer(bookId, next)
    setTimer(next)
  }

  const isRunning = !!timer.activeSince

  return (
    <div style={{
      background: isRunning ? 'rgba(192,132,252,0.08)' : 'rgba(240,230,255,0.04)',
      borderRadius: 14,
      padding: '14px 16px',
      border: `1px solid ${isRunning ? 'rgba(192,132,252,0.3)' : 'rgba(240,230,255,0.08)'}`,
      transition: 'all 0.3s ease',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
          ⏱ Temps de lecture
        </div>
        {elapsed > 0 && (
          <button onClick={reset} style={{
            fontSize: 10,
            color: 'rgba(240,230,255,0.3)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: 2,
          }}>
            Réinitialiser
          </button>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={toggle} style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          border: 'none',
          background: isRunning
            ? 'linear-gradient(135deg, #ef4444, #f87171)'
            : 'linear-gradient(135deg, #7c3aed, #c084fc)',
          color: '#fff',
          cursor: 'pointer',
          fontSize: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isRunning
            ? '0 0 20px rgba(239,68,68,0.5)'
            : '0 4px 16px rgba(192,132,252,0.4)',
          flexShrink: 0,
        }}>
          {isRunning ? '⏸' : '▶'}
        </button>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 28,
            fontWeight: 700,
            color: isRunning ? '#c084fc' : '#f0e6ff',
            letterSpacing: '-0.02em',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {fmtClock(elapsed)}
          </div>
          <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.45)', marginTop: 4 }}>
            {isRunning ? 'En cours…' : elapsed > 0 ? `Total : ${fmtDuration(elapsed)}` : 'Démarrer la lecture'}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── QuotesSection ─────────────────────────────────────────────

function QuotesSection({ bookId }: { bookId: string }) {
  const { quotes, fetchQuotes, addQuote, deleteQuote } = useQuotes(bookId)
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [newPage, setNewPage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchQuotes() }, [fetchQuotes])

  const save = async () => {
    if (!newText.trim()) return
    setSaving(true)
    await addQuote(newText.trim(), newPage ? Number(newPage) : null)
    setNewText('')
    setNewPage('')
    setAdding(false)
    setSaving(false)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
          ❝ Citations {quotes.length > 0 && (
            <span style={{ color: 'rgba(240,230,255,0.25)', marginLeft: 4 }}>· {quotes.length}</span>
          )}
        </div>
        {!adding && (
          <button onClick={() => setAdding(true)} style={{
            fontSize: 12,
            color: '#c084fc',
            background: 'rgba(192,132,252,0.1)',
            border: '1px solid rgba(192,132,252,0.25)',
            borderRadius: 8,
            padding: '3px 10px',
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
          }}>
            ＋ Ajouter
          </button>
        )}
      </div>

      {adding && (
        <div style={{
          background: 'rgba(192,132,252,0.06)',
          border: '1px solid rgba(192,132,252,0.2)',
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
        }}>
          <textarea
            value={newText}
            onChange={e => setNewText(e.target.value)}
            placeholder="« Collez ou écrivez votre citation… »"
            autoFocus
            style={{
              width: '100%',
              minHeight: 60,
              padding: '8px 10px',
              borderRadius: 8,
              background: 'rgba(240,230,255,0.04)',
              border: '1px solid rgba(240,230,255,0.08)',
              color: '#f0e6ff',
              fontSize: 13,
              fontFamily: "'Playfair Display', serif",
              fontStyle: 'italic',
              resize: 'vertical',
              outline: 'none',
              boxSizing: 'border-box',
              lineHeight: 1.5,
            }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
            <input
              value={newPage}
              onChange={e => setNewPage(e.target.value)}
              type="number"
              placeholder="Page"
              min={1}
              style={{
                width: 80,
                padding: '6px 10px',
                borderRadius: 8,
                background: 'rgba(240,230,255,0.04)',
                border: '1px solid rgba(240,230,255,0.08)',
                color: '#f0e6ff',
                fontSize: 12,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ flex: 1 }} />
            <button onClick={() => { setAdding(false); setNewText(''); setNewPage('') }} style={{
              padding: '6px 12px',
              fontSize: 12,
              borderRadius: 8,
              background: 'transparent',
              border: '1px solid rgba(240,230,255,0.1)',
              color: 'rgba(240,230,255,0.5)',
              cursor: 'pointer',
            }}>
              Annuler
            </button>
            <button onClick={save} disabled={saving} style={{
              padding: '6px 14px',
              fontSize: 12,
              borderRadius: 8,
              border: 'none',
              background: 'linear-gradient(135deg, #7c3aed, #c084fc)',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}>
              Sauvegarder
            </button>
          </div>
        </div>
      )}

      {quotes.length === 0 && !adding ? (
        <div style={{
          padding: '18px',
          textAlign: 'center',
          color: 'rgba(240,230,255,0.25)',
          fontSize: 13,
          fontFamily: "'Playfair Display', serif",
          fontStyle: 'italic',
          border: '1px dashed rgba(240,230,255,0.08)',
          borderRadius: 12,
        }}>
          Aucune citation pour l'instant — ajoutez vos passages préférés ✦
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {quotes.map(q => (
            <div key={q.id} style={{
              position: 'relative',
              background: 'rgba(240,230,255,0.03)',
              border: '1px solid rgba(240,230,255,0.06)',
              borderRadius: 12,
              padding: '12px 14px',
              borderLeft: '3px solid rgba(192,132,252,0.5)',
            }}>
              <div style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: 'italic',
                fontSize: 14,
                color: '#f0e6ff',
                lineHeight: 1.6,
                marginBottom: 6,
                paddingRight: 36,
              }}>
                « {q.content} »
              </div>
              <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'rgba(240,230,255,0.4)' }}>
                {q.page && <span>Page {q.page}</span>}
                <span>
                  {new Date(q.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <button
                onClick={() => deleteQuote(q.id)}
                title="Supprimer"
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: 'none',
                  background: 'transparent',
                  color: 'rgba(240,230,255,0.3)',
                  cursor: 'pointer',
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                🗑
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── ReviewSection ─────────────────────────────────────────────

function ReviewSection({ bookId }: { bookId: string }) {
  const { review, fetchReview, saveReview } = useReview(bookId)
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchReview() }, [fetchReview])
  useEffect(() => { setText(review?.content ?? '') }, [review])

  const save = async () => {
    if (!text.trim()) return
    setSaving(true)
    await saveReview(text.trim())
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, fontWeight: 600 }}>
        Mes notes & impressions
      </div>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Tes pensées sur ce livre..."
        style={{
          width: '100%',
          minHeight: 90,
          padding: '12px 14px',
          borderRadius: 12,
          background: 'rgba(240,230,255,0.04)',
          border: '1px solid rgba(240,230,255,0.1)',
          color: '#f0e6ff',
          fontSize: 14,
          fontFamily: "'DM Sans', sans-serif",
          resize: 'vertical',
          outline: 'none',
          lineHeight: 1.6,
          boxSizing: 'border-box',
        }}
      />
      {text.trim() && text !== (review?.content ?? '') && (
        <button onClick={save} disabled={saving} style={{
          marginTop: 8,
          padding: '6px 16px',
          borderRadius: 8,
          border: 'none',
          background: saved ? 'rgba(125,232,160,0.2)' : 'rgba(192,132,252,0.15)',
          color: saved ? '#7de8a0' : '#c084fc',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          {saved ? '✓ Sauvegardé' : saving ? '…' : 'Sauvegarder l\'avis'}
        </button>
      )}
    </div>
  )
}

// ── BookDetailModal ───────────────────────────────────────────

interface BookDetailModalProps {
  book: Book
  onClose: () => void
  onUpdate?: (id: string, updates: Partial<Book>) => Promise<unknown>
  onDelete?: (id: string) => Promise<unknown>
}

export function BookDetailModal({ book, onClose, onUpdate, onDelete }: BookDetailModalProps) {
  const updateBook = onUpdate ?? ((_id: string, _updates: Partial<Book>) => Promise.resolve())
  const deleteBook = onDelete ?? ((_id: string) => Promise.resolve())
  const [status, setStatus] = useState<BookStatus>(book.status)
  const [rating, setRating] = useState(book.rating)
  const [page, setPage] = useState(book.current_page)
  const [saved, setSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const save = async () => {
    const updates: Partial<Book> = { status, rating, current_page: page }
    if (page >= book.total_pages && book.total_pages > 0 && status !== 'read') {
      updates.status = 'read'
      updates.finished_at = new Date().toISOString()
    }
    if (page > 0 && book.status === 'to-read' && status !== 'reading') {
      updates.status = 'reading'
      updates.started_at = new Date().toISOString()
    }
    await updateBook(book.id, updates)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleDelete = async () => {
    if (!confirm(`Supprimer "${book.title}" ?`)) return
    setDeleting(true)
    await deleteBook(book.id)
    onClose()
  }

  const pct = book.total_pages > 0
    ? Math.min(100, Math.round((page / book.total_pages) * 100))
    : 0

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
        padding: '24px 16px',
        animation: 'fadeIn 0.2s ease',
        overflowY: 'auto',
      }}
    >
      <div style={{
        background: '#12082a',
        border: '1px solid rgba(192,132,252,0.2)',
        borderRadius: 24,
        width: 'min(860px, 100%)',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 40px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(192,132,252,0.1)',
        scrollbarWidth: 'none',
      }}>
        {/* Header color band */}
        <div style={{
          height: 8,
          borderRadius: '24px 24px 0 0',
          background: `linear-gradient(90deg, ${book.color}, #c084fc, #f472b6)`,
        }} />

        <div style={{ padding: '28px 24px 32px', display: 'flex', gap: 28, flexWrap: 'wrap' }}>
          {/* Left column: cover + status + quick actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <BookCover book={book} size="lg" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 130 }}>
              <StatusBadge status={status} />
              <div style={{ display: 'flex', gap: 4 }}>
                {(['read', 'reading', 'to-read'] as BookStatus[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    style={{
                      flex: 1,
                      padding: '4px 0',
                      fontSize: 9,
                      borderRadius: 6,
                      border: '1px solid',
                      borderColor: status === s ? STATUS_COLORS[s] : 'rgba(240,230,255,0.1)',
                      background: status === s ? STATUS_COLORS[s] + '22' : 'transparent',
                      color: status === s ? STATUS_COLORS[s] : 'rgba(240,230,255,0.4)',
                      cursor: 'pointer',
                      fontFamily: "'DM Sans', sans-serif",
                      fontWeight: 600,
                    }}
                  >
                    {STATUS_LABELS[s].replace(' ✓', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: details + sections */}
          <div style={{ flex: 1, minWidth: 260, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Title / author / close */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 24,
                  color: '#f0e6ff',
                  lineHeight: 1.2,
                  marginBottom: 5,
                }}>
                  {book.title}
                </div>
                <div style={{ fontSize: 14, color: 'rgba(240,230,255,0.55)' }}>{book.author}</div>
              </div>
              <button onClick={onClose} style={{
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
                flexShrink: 0,
              }}>✕</button>
            </div>

            {/* Meta tags */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 100, background: 'rgba(192,132,252,0.12)', color: '#c084fc', border: '1px solid rgba(192,132,252,0.2)' }}>
                {book.genre}
              </span>
              <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 100, background: 'rgba(240,230,255,0.06)', color: 'rgba(240,230,255,0.45)', border: '1px solid rgba(240,230,255,0.08)' }}>
                Étagère {book.shelf}
              </span>
              <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 100, background: 'rgba(240,230,255,0.06)', color: 'rgba(240,230,255,0.45)', border: '1px solid rgba(240,230,255,0.08)' }}>
                {book.total_pages} pages
              </span>
            </div>

            {/* Rating */}
            <div>
              <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, fontWeight: 600 }}>
                Ma note
              </div>
              <StarRating rating={rating} onRate={setRating} size={24} />
            </div>

            {/* Progress */}
            {book.total_pages > 0 && (
              <div>
                <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, fontWeight: 600 }}>
                  Progression
                </div>
                <div>
                  <div style={{ height: 6, borderRadius: 3, background: 'rgba(240,230,255,0.08)', overflow: 'hidden' }}>
                    <div style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: 3,
                      background: 'linear-gradient(90deg, #c084fc88, #c084fc)',
                      boxShadow: '0 0 8px #c084fc66',
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.45)', marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{page.toLocaleString('fr-FR')} / {book.total_pages.toLocaleString('fr-FR')} pages</span>
                    <span style={{ color: '#c084fc', fontWeight: 700 }}>{pct}%</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
                    <input
                      type="range"
                      min={0}
                      max={book.total_pages}
                      value={page}
                      onChange={e => setPage(Number(e.target.value))}
                      style={{ flex: 1, accentColor: '#c084fc' }}
                    />
                    <input
                      type="number"
                      value={page}
                      min={0}
                      max={book.total_pages}
                      onChange={e => setPage(Math.min(book.total_pages, Math.max(0, Number(e.target.value))))}
                      style={{
                        width: 70,
                        padding: '4px 8px',
                        borderRadius: 8,
                        background: 'rgba(240,230,255,0.06)',
                        border: '1px solid rgba(240,230,255,0.12)',
                        color: '#f0e6ff',
                        fontSize: 13,
                        fontFamily: "'DM Sans', sans-serif",
                        textAlign: 'center',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Chrono */}
            <ChronoSection bookId={book.id} />

            {/* Review / Notes */}
            <ReviewSection bookId={book.id} />

            {/* Citations */}
            <QuotesSection bookId={book.id} />

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={save}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 12,
                  border: 'none',
                  background: saved ? '#7de8a022' : 'linear-gradient(135deg, #7c3aed, #a855f7)',
                  color: saved ? '#7de8a0' : '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: saved ? 'none' : '0 4px 20px rgba(168,85,247,0.4)',
                }}
              >
                {saved ? '✓ Sauvegardé !' : 'Sauvegarder'}
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  border: '1px solid rgba(239,68,68,0.3)',
                  background: 'rgba(239,68,68,0.08)',
                  color: 'rgba(239,68,68,0.7)',
                  cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                }}
              >
                🗑
              </button>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  )
}
