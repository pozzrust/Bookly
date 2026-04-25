import { useState } from 'react'
import { useBooks } from '@/hooks/useBooks'
import type { Book, BookStatus } from '@/types/database'

const STATUS_TABS: { label: string; value: BookStatus | 'all' }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'En cours', value: 'reading' },
  { label: 'Lus', value: 'read' },
  { label: 'À lire', value: 'to-read' },
]

const STATUS_COLORS: Record<BookStatus, string> = {
  'read': '#7de8a0',
  'reading': '#c084fc',
  'to-read': 'rgba(240,230,255,0.4)',
}

const STATUS_LABELS: Record<BookStatus, string> = {
  'read': 'Lu ✓',
  'reading': 'En cours',
  'to-read': 'À lire',
}

export function LibraryPage() {
  const { books, loading, updateProgress, deleteBook } = useBooks()
  const [filter, setFilter] = useState<BookStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  const filtered = books
    .filter(b => !b.is_wishlist)
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b =>
      search === '' ||
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
    )

  return (
    <div style={{ padding: '20px 16px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 28,
          color: '#f0e6ff',
          margin: 0,
          letterSpacing: '-0.02em',
        }}>
          Ma bibliothèque
        </h1>
        <p style={{ color: 'rgba(240,230,255,0.4)', fontSize: 13, marginTop: 4 }}>
          {books.filter(b => !b.is_wishlist).length} livre{books.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Search */}
      <input
        type="search"
        placeholder="Rechercher un titre, un auteur…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: 12,
          background: 'rgba(240,230,255,0.05)',
          border: '1px solid rgba(192,132,252,0.2)',
          color: '#f0e6ff',
          fontSize: 14,
          fontFamily: "'DM Sans', sans-serif",
          outline: 'none',
          boxSizing: 'border-box',
          marginBottom: 16,
        }}
      />

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
        {STATUS_TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            style={{
              padding: '7px 16px',
              borderRadius: 100,
              border: '1px solid',
              borderColor: filter === tab.value ? '#c084fc' : 'rgba(240,230,255,0.1)',
              background: filter === tab.value ? 'rgba(192,132,252,0.15)' : 'transparent',
              color: filter === tab.value ? '#c084fc' : 'rgba(240,230,255,0.5)',
              fontSize: 13,
              fontWeight: filter === tab.value ? 700 : 400,
              fontFamily: "'DM Sans', sans-serif",
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Book list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'rgba(240,230,255,0.3)' }}>
          Chargement…
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: 60,
          color: 'rgba(240,230,255,0.3)',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          Aucun livre trouvé 📖
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(book => (
            <BookCard
              key={book.id}
              book={book}
              onProgressUpdate={updateProgress}
              onDelete={deleteBook}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── BookCard component ─────────────────────────────────────────
function BookCard({
  book,
  onProgressUpdate,
  onDelete,
}: {
  book: Book
  onProgressUpdate: (id: string, page: number) => void
  onDelete: (id: string) => void
}) {
  const pct = book.total_pages > 0
    ? Math.min(100, Math.round((book.current_page / book.total_pages) * 100))
    : 0

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(192,132,252,0.1)',
      borderRadius: 16,
      padding: 16,
      display: 'flex',
      gap: 14,
      alignItems: 'flex-start',
    }}>
      {/* Cover */}
      <div style={{
        width: 52,
        height: 78,
        borderRadius: 6,
        background: book.color,
        flexShrink: 0,
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}>
        {book.cover_url && (
          <img
            src={book.cover_url}
            alt={book.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 16,
          color: '#f0e6ff',
          marginBottom: 2,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {book.title}
        </div>
        <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.45)', marginBottom: 8 }}>
          {book.author}
        </div>

        {/* Status badge */}
        <span style={{
          fontSize: 10,
          fontWeight: 700,
          padding: '3px 8px',
          borderRadius: 100,
          background: STATUS_COLORS[book.status] + '22',
          color: STATUS_COLORS[book.status],
          border: `1px solid ${STATUS_COLORS[book.status]}55`,
          fontFamily: "'DM Sans', sans-serif",
        }}>
          {STATUS_LABELS[book.status]}
        </span>

        {/* Progress */}
        {book.status === 'reading' && (
          <div style={{ marginTop: 10 }}>
            <div style={{
              height: 4,
              borderRadius: 2,
              background: 'rgba(240,230,255,0.08)',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${pct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #7c3aed, #c084fc)',
                borderRadius: 2,
              }} />
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 4,
              fontSize: 10,
              color: 'rgba(240,230,255,0.35)',
            }}>
              <span>{book.current_page} / {book.total_pages} pages</span>
              <span style={{ color: '#c084fc', fontWeight: 700 }}>{pct}%</span>
            </div>
          </div>
        )}

        {/* Rating */}
        {book.rating > 0 && (
          <div style={{ marginTop: 6, fontSize: 12, color: '#fbbf24' }}>
            {'★'.repeat(book.rating)}{'☆'.repeat(5 - book.rating)}
          </div>
        )}
      </div>
    </div>
  )
}
