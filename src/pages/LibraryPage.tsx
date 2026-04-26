import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useBooks } from '@/hooks/useBooks'
import { useAuth } from '@/hooks/useAuth'
import { BookCover } from '@/components/BookCover'
import { StarRating } from '@/components/StarRating'
import { StatusBadge } from '@/components/StatusBadge'
import { AddBookModal } from '@/components/AddBookModal'
import { BookDetailModal } from '@/components/BookDetailModal'
import { ReadingTimerWidget } from '@/components/ReadingTimerWidget'
import { StopSessionModal } from '@/components/StopSessionModal'
import type { Book, BookStatus } from '@/types/database'

const STATUS_TABS: { label: string; value: BookStatus | 'all' }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'En cours', value: 'reading' },
  { label: 'Lus', value: 'read' },
  { label: 'À lire', value: 'to-read' },
]

type ViewMode = 'grid' | 'list' | 'shelf'

const VIEW_BUTTONS: { v: ViewMode; icon: string; label: string }[] = [
  { v: 'grid',  icon: '⊞', label: 'Vue grille' },
  { v: 'list',  icon: '☰', label: 'Vue liste' },
  { v: 'shelf', icon: '📚', label: 'Vue étagères' },
]

function greeting(name: string) {
  const h = new Date().getHours()
  const g = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'
  return `${g}, ${name} 👋`
}

export function LibraryPage() {
  const { books, loading, updateBook, deleteBook, refetch } = useBooks()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<BookStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [view, setView] = useState<ViewMode>('grid')
  const [showAdd, setShowAdd] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [stopData, setStopData] = useState<{ book: Book; elapsedSeconds: number } | null>(null)

  // FAB ou navigation externe → ouvrir modal
  useEffect(() => {
    const state = location.state as { addBook?: boolean } | null
    if (state?.addBook) {
      setShowAdd(true)
      navigate('/', { replace: true, state: {} })
    }
  }, [location.state, navigate])

  const username = user?.user_metadata?.username
    || user?.email?.split('@')[0]
    || 'lecteur'

  const allNonWishlist = books.filter(b => !b.is_wishlist)

  const filtered = allNonWishlist
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b =>
      search === '' ||
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
    )

  const shelfFiltered = allNonWishlist.filter(b =>
    search === '' ||
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  )

  const handleMoveBook = async (bookId: string, shelf: number) => {
    await updateBook(bookId, { shelf })
  }

  return (
    <div style={{ padding: '20px 16px', maxWidth: view === 'shelf' ? 940 : 780, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{
              fontSize: 12, color: 'rgba(240,230,255,0.38)', margin: '0 0 2px',
              fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.03em',
            }}>
              {greeting(username)}
            </p>
            <h1 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 26, color: '#f0e6ff', margin: 0, letterSpacing: '-0.02em',
            }}>
              Ma bibliothèque
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'rgba(240,230,255,0.3)', fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
              {allNonWishlist.length} livre{allNonWishlist.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <span style={{
          position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
          fontSize: 14, color: 'rgba(240,230,255,0.3)', pointerEvents: 'none',
        }}>⌕</span>
        <input
          type="text"
          placeholder="Titre, auteur…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '11px 16px 11px 38px',
            borderRadius: 12,
            background: 'rgba(240,230,255,0.05)',
            border: '1px solid rgba(192,132,252,0.18)',
            color: '#f0e6ff', fontSize: 14,
            fontFamily: "'DM Sans', sans-serif",
            outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Filter tabs + view toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'center' }}>
        {view !== 'shelf' ? (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', flex: 1, paddingBottom: 2 }}>
            {STATUS_TABS.map(tab => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                style={{
                  padding: '6px 14px', borderRadius: 100, border: '1px solid',
                  borderColor: filter === tab.value ? '#c084fc' : 'rgba(240,230,255,0.1)',
                  background: filter === tab.value ? 'rgba(192,132,252,0.15)' : 'transparent',
                  color: filter === tab.value ? '#c084fc' : 'rgba(240,230,255,0.45)',
                  fontSize: 12, fontWeight: filter === tab.value ? 700 : 400,
                  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                  transition: 'all 0.15s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div style={{ flex: 1 }} />
        )}

        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {VIEW_BUTTONS.map(({ v, icon, label }) => (
            <button
              key={v}
              onClick={() => setView(v)}
              title={label}
              style={{
                width: 34, height: 34, borderRadius: 8, border: '1px solid',
                borderColor: view === v ? '#c084fc' : 'rgba(240,230,255,0.1)',
                background: view === v ? 'rgba(192,132,252,0.15)' : 'transparent',
                color: view === v ? '#c084fc' : 'rgba(240,230,255,0.35)',
                cursor: 'pointer', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 14, transition: 'all 0.15s',
              }}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'rgba(240,230,255,0.3)' }}>
          <div style={{
            width: 32, height: 32, border: '2px solid rgba(192,132,252,0.2)',
            borderTopColor: '#c084fc', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto 12px',
          }} />
          Chargement…
        </div>
      ) : view === 'shelf' ? (
        <ShelfView books={shelfFiltered} onBook={setSelectedBook} onMoveBook={handleMoveBook} />
      ) : filtered.length === 0 ? (
        <EmptyState hasBooks={allNonWishlist.length > 0} onAdd={() => setShowAdd(true)} />
      ) : view === 'grid' ? (
        <GridView books={filtered} onBook={setSelectedBook} onStopTimer={(b, s) => setStopData({ book: b, elapsedSeconds: s })} />
      ) : (
        <ListView books={filtered} onBook={setSelectedBook} onStopTimer={(b, s) => setStopData({ book: b, elapsedSeconds: s })} />
      )}

      {/* Modals */}
      {showAdd && (
        <AddBookModal onClose={() => { setShowAdd(false); refetch() }} />
      )}
      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onUpdate={updateBook}
          onDelete={async (id) => { await deleteBook(id); setSelectedBook(null) }}
          onClose={() => setSelectedBook(null)}
        />
      )}
      {stopData && (
        <StopSessionModal
          book={stopData.book}
          elapsedSeconds={stopData.elapsedSeconds}
          onDone={() => { setStopData(null); refetch() }}
          onCancel={() => setStopData(null)}
        />
      )}
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
    </div>
  )
}

// ── Empty state ────────────────────────────────────────────────

function EmptyState({ hasBooks, onAdd }: { hasBooks: boolean; onAdd: () => void }) {
  if (hasBooks) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(240,230,255,0.3)' }}>
        Aucun livre trouvé 📖
      </div>
    )
  }
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', maxWidth: 320, margin: '0 auto' }}>
      <svg width="120" height="100" viewBox="0 0 120 100" fill="none" style={{ marginBottom: 20, opacity: 0.35 }}>
        <rect x="10" y="20" width="30" height="60" rx="3" fill="#7c3aed" opacity="0.7" />
        <rect x="14" y="24" width="22" height="3" rx="1" fill="#f0e6ff" opacity="0.5" />
        <rect x="14" y="30" width="16" height="2" rx="1" fill="#f0e6ff" opacity="0.3" />
        <rect x="46" y="12" width="30" height="68" rx="3" fill="#a855f7" />
        <rect x="50" y="16" width="22" height="3" rx="1" fill="#f0e6ff" opacity="0.5" />
        <rect x="50" y="22" width="16" height="2" rx="1" fill="#f0e6ff" opacity="0.3" />
        <rect x="50" y="27" width="19" height="2" rx="1" fill="#f0e6ff" opacity="0.3" />
        <rect x="82" y="24" width="28" height="56" rx="3" fill="#6d28d9" opacity="0.8" />
        <rect x="86" y="28" width="20" height="3" rx="1" fill="#f0e6ff" opacity="0.5" />
        <rect x="86" y="34" width="14" height="2" rx="1" fill="#f0e6ff" opacity="0.3" />
        <rect x="10" y="82" width="100" height="4" rx="2" fill="#9a7050" opacity="0.6" />
      </svg>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#f0e6ff', marginBottom: 8 }}>
        Ta bibliothèque est vide
      </div>
      <div style={{ fontSize: 13, color: 'rgba(240,230,255,0.35)', marginBottom: 24, lineHeight: 1.5 }}>
        Ajoute ton premier livre et commence à suivre ta lecture.
      </div>
      <button
        onClick={onAdd}
        style={{
          padding: '11px 28px', borderRadius: 12, border: 'none',
          background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
          color: '#fff', fontFamily: "'DM Sans', sans-serif",
          fontSize: 14, fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(168,85,247,0.4)',
        }}
      >
        + Ajouter un livre
      </button>
    </div>
  )
}

// ── ShelfView ──────────────────────────────────────────────────

function ShelfView({
  books,
  onBook,
  onMoveBook,
}: {
  books: Book[]
  onBook: (b: Book) => void
  onMoveBook: (bookId: string, shelf: number) => Promise<void>
}) {
  const [shelfNames, setShelfNames] = useState<Record<number, string>>(() => {
    try { return JSON.parse(localStorage.getItem('bookly_shelf_names') ?? '{}') } catch { return {} }
  })
  const [editingShelf, setEditingShelf] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [dragOverShelf, setDragOverShelf] = useState<number | null>(null)

  const allShelfNums = [...new Set([
    ...books.map(b => b.shelf),
    ...Object.keys(shelfNames).map(Number),
  ])].sort((a, b) => a - b)
  if (allShelfNums.length === 0) allShelfNums.push(1)
  const maxShelf = Math.max(...allShelfNums)

  function persistNames(updated: Record<number, string>) {
    setShelfNames(updated)
    localStorage.setItem('bookly_shelf_names', JSON.stringify(updated))
  }

  return (
    <div style={{ paddingBottom: 32 }}>
      {allShelfNums.map(shelfNum => {
        const shelfBooks = books.filter(b => b.shelf === shelfNum)
        const name = shelfNames[shelfNum] ?? `Étagère ${shelfNum}`
        const isOver = dragOverShelf === shelfNum

        return (
          <div key={shelfNum} style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              {editingShelf === shelfNum ? (
                <input
                  autoFocus
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  onBlur={() => { persistNames({ ...shelfNames, [shelfNum]: editName.trim() || name }); setEditingShelf(null) }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') { persistNames({ ...shelfNames, [shelfNum]: editName.trim() || name }); setEditingShelf(null) }
                    if (e.key === 'Escape') setEditingShelf(null)
                  }}
                  style={{
                    background: 'rgba(192,132,252,0.1)', border: '1px solid #c084fc',
                    borderRadius: 6, color: '#f0e6ff', fontSize: 11, fontWeight: 700,
                    padding: '3px 10px', outline: 'none',
                    fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.08em', textTransform: 'uppercase',
                  }}
                />
              ) : (
                <button
                  onClick={() => { setEditingShelf(shelfNum); setEditName(name) }}
                  style={{
                    background: 'none', border: 'none', color: 'rgba(240,230,255,0.45)',
                    fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                    cursor: 'pointer', padding: '3px 6px', borderRadius: 4,
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}
                >
                  {name} <span style={{ fontSize: 10, opacity: 0.55 }}>✎</span>
                </button>
              )}
              <span style={{ fontSize: 11, color: 'rgba(240,230,255,0.2)', fontFamily: "'DM Sans', sans-serif" }}>
                {shelfBooks.length} livre{shelfBooks.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div
              onDragOver={e => { e.preventDefault(); setDragOverShelf(shelfNum) }}
              onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOverShelf(null) }}
              onDrop={async e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) await onMoveBook(id, shelfNum); setDragOverShelf(null) }}
              style={{
                background: isOver ? 'rgba(192,132,252,0.07)' : 'rgba(240,230,255,0.015)',
                border: `1px solid ${isOver ? 'rgba(192,132,252,0.4)' : 'rgba(240,230,255,0.05)'}`,
                borderBottom: 'none', borderRadius: '12px 12px 0 0',
                padding: '20px 16px 0', minHeight: 170, transition: 'all 0.15s', position: 'relative',
              }}
            >
              <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', flexWrap: 'wrap', minHeight: 138 }}>
                {shelfBooks.length === 0 && (
                  <div style={{
                    position: 'absolute', inset: 0, display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    color: 'rgba(240,230,255,0.15)', fontSize: 13,
                    fontFamily: "'DM Sans', sans-serif", pointerEvents: 'none',
                  }}>
                    Glisser des livres ici…
                  </div>
                )}
                {shelfBooks.map(book => (
                  <div
                    key={book.id}
                    draggable
                    onDragStart={e => { e.dataTransfer.setData('text/plain', book.id); e.dataTransfer.effectAllowed = 'move' }}
                    onClick={() => onBook(book)}
                    title={`${book.title}\n${book.author}`}
                    style={{ cursor: 'grab', transition: 'transform 0.2s, filter 0.2s', flexShrink: 0, position: 'relative', zIndex: 1 }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.transform = 'translateY(-10px)'; el.style.filter = 'drop-shadow(0 12px 24px rgba(0,0,0,0.7))'; el.style.zIndex = '10' }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.transform = ''; el.style.filter = ''; el.style.zIndex = '1' }}
                  >
                    <BookCover book={book} size="shelf" />
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              height: 16, background: 'linear-gradient(180deg, #9a7050 0%, #6b4c2a 40%, #4a3019 100%)',
              borderRadius: '0 0 6px 6px', boxShadow: '0 6px 18px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,200,120,0.25)',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 22px, rgba(0,0,0,0.06) 22px, rgba(0,0,0,0.06) 23px)',
              }} />
            </div>
          </div>
        )
      })}

      <button
        onClick={() => persistNames({ ...shelfNames, [maxShelf + 1]: `Étagère ${maxShelf + 1}` })}
        style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
          border: '1px dashed rgba(192,132,252,0.3)', borderRadius: 12,
          background: 'transparent', color: 'rgba(192,132,252,0.5)',
          fontSize: 13, fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', transition: 'all 0.15s',
        }}
        onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.borderColor = '#c084fc'; el.style.color = '#c084fc'; el.style.background = 'rgba(192,132,252,0.05)' }}
        onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.borderColor = 'rgba(192,132,252,0.3)'; el.style.color = 'rgba(192,132,252,0.5)'; el.style.background = 'transparent' }}
      >
        + Nouvelle étagère
      </button>
    </div>
  )
}

// ── GridView ──────────────────────────────────────────────────

function GridView({
  books,
  onBook,
  onStopTimer,
}: {
  books: Book[]
  onBook: (b: Book) => void
  onStopTimer: (book: Book, elapsedSeconds: number) => void
}) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))',
      gap: 14, paddingBottom: 100,
    }}>
      {books.map((book, i) => (
        <div
          key={book.id}
          onClick={() => onBook(book)}
          style={{
            background: 'rgba(240,230,255,0.03)', borderRadius: 16,
            overflow: 'visible', border: '1px solid rgba(240,230,255,0.07)',
            cursor: 'pointer',
            transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
            display: 'flex', flexDirection: 'column',
            animation: `fadeUp 0.35s ${Math.min(i * 0.03, 0.3)}s ease both`,
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLDivElement
            el.style.transform = 'translateY(-4px)'
            el.style.boxShadow = '0 16px 40px rgba(0,0,0,0.45)'
            el.style.borderColor = 'rgba(192,132,252,0.25)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLDivElement
            el.style.transform = ''
            el.style.boxShadow = ''
            el.style.borderColor = 'rgba(240,230,255,0.07)'
          }}
        >
          <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '16px 16px 0 0', flexShrink: 0 }}>
            <BookCover book={book} size="grid" />
            <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}>
              <StatusBadge status={book.status} />
            </div>
            {book.status === 'reading' && book.total_pages > 0 && (
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2 }}>
                <div style={{ height: 3, background: 'rgba(0,0,0,0.4)' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.round((book.current_page / book.total_pages) * 100)}%`,
                    background: 'linear-gradient(90deg, #7c3aed, #c084fc)',
                    boxShadow: '0 0 6px #c084fc',
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>
            )}
          </div>
          <div style={{ padding: '10px 12px 12px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{
              fontSize: 13, color: '#f0e6ff', fontWeight: 600, marginBottom: 3,
              fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3,
              overflow: 'hidden', display: '-webkit-box',
              WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            } as React.CSSProperties}>
              {book.title}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(240,230,255,0.4)', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
              {book.author}
            </div>
            {book.rating > 0 && <StarRating rating={book.rating} size={11} />}
            {book.status === 'reading' && (
              <ReadingTimerWidget book={book} onStop={s => onStopTimer(book, s)} />
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── ListView ──────────────────────────────────────────────────

function ListView({
  books,
  onBook,
  onStopTimer,
}: {
  books: Book[]
  onBook: (b: Book) => void
  onStopTimer: (book: Book, elapsedSeconds: number) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 100 }}>
      {books.map((book, i) => {
        const pct = book.total_pages > 0
          ? Math.min(100, Math.round((book.current_page / book.total_pages) * 100))
          : 0

        return (
          <div
            key={book.id}
            onClick={() => onBook(book)}
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(192,132,252,0.1)',
              borderRadius: 16, padding: 14,
              display: 'flex', gap: 14, alignItems: 'flex-start',
              cursor: 'pointer', transition: 'background 0.15s',
              animation: `fadeUp 0.3s ${Math.min(i * 0.025, 0.3)}s ease both`,
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(192,132,252,0.06)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)' }}
          >
            <BookCover book={book} size="md" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 15, color: '#f0e6ff', marginBottom: 2,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {book.title}
              </div>
              <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.45)', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>
                {book.author}
              </div>
              <StatusBadge status={book.status} />
              {book.status === 'reading' && book.total_pages > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ height: 4, borderRadius: 2, background: 'rgba(240,230,255,0.08)', overflow: 'hidden' }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: 2,
                      background: 'linear-gradient(90deg, #7c3aed, #c084fc)',
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 10, color: 'rgba(240,230,255,0.35)' }}>
                    <span>{book.current_page} / {book.total_pages} pages</span>
                    <span style={{ color: '#c084fc', fontWeight: 700 }}>{pct}%</span>
                  </div>
                </div>
              )}
              {book.status === 'reading' && (
                <ReadingTimerWidget book={book} onStop={s => onStopTimer(book, s)} />
              )}
              {book.rating > 0 && (
                <div style={{ marginTop: 6 }}>
                  <StarRating rating={book.rating} size={12} />
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
