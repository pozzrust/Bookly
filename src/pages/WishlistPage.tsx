// ─── WishlistPage ─────────────────────────────────────────────
import { useBooks } from '@/hooks/useBooks'

export function WishlistPage() {
  const { books, loading } = useBooks()
  const wishlist = books.filter(b => b.is_wishlist)

  return (
    <div style={{ padding: '20px 16px', maxWidth: 680, margin: '0 auto' }}>
      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 28, color: '#f0e6ff',
        margin: '0 0 8px',
      }}>
        Wishlist ✨
      </h1>
      <p style={{ color: 'rgba(240,230,255,0.4)', fontSize: 13, margin: '0 0 24px' }}>
        {wishlist.length} livre{wishlist.length > 1 ? 's' : ''} à découvrir
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'rgba(240,230,255,0.3)' }}>
          Chargement…
        </div>
      ) : wishlist.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: 60,
          color: 'rgba(240,230,255,0.3)',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✨</div>
          <div>Ta wishlist est vide</div>
          <div style={{ fontSize: 12, marginTop: 8, opacity: 0.6 }}>
            Ajoute des livres que tu veux lire
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {wishlist.map(book => (
            <div key={book.id} style={{
              background: 'rgba(251,191,36,0.04)',
              border: '1px solid rgba(251,191,36,0.15)',
              borderRadius: 14,
              padding: '14px 16px',
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}>
              <div style={{
                width: 44,
                height: 64,
                borderRadius: 6,
                background: book.color,
                flexShrink: 0,
                overflow: 'hidden',
              }}>
                {book.cover_url && (
                  <img src={book.cover_url} alt={book.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )}
              </div>
              <div>
                <div style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 15, color: '#f0e6ff',
                }}>
                  {book.title}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(240,230,255,0.45)', marginTop: 2 }}>
                  {book.author}
                </div>
                <div style={{ fontSize: 11, color: '#fbbf24', marginTop: 4 }}>
                  {book.genre}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
