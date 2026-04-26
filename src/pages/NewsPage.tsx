import { useState } from 'react'
import { useNews } from '@/hooks/useNews'
import { AddNewsModal } from '@/components/AddNewsModal'
import type { News, NewsCategory } from '@/types/database'

const CATEGORY_CONFIG: Record<NewsCategory, { label: string; color: string; bg: string }> = {
  sortie:        { label: 'Nouvelle sortie', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)'  },
  auteur:        { label: 'Auteur·ice',      color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
  coup_de_coeur: { label: 'Coup de cœur',   color: '#f472b6', bg: 'rgba(244,114,182,0.12)' },
  evenement:     { label: 'Événement',       color: '#34d399', bg: 'rgba(52,211,153,0.12)'  },
}

function relativeDate(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(diff / 86400000)
  const w = Math.floor(d / 7)
  const mo = Math.floor(d / 30)
  if (m < 1)  return "À l'instant"
  if (m < 60) return `Il y a ${m} min`
  if (h < 24) return `Il y a ${h}h`
  if (d === 1) return 'Hier'
  if (d < 7)  return `Il y a ${d} jours`
  if (w === 1) return 'Il y a 1 semaine'
  if (w < 4)  return `Il y a ${w} semaines`
  if (mo === 1) return 'Il y a 1 mois'
  return `Il y a ${mo} mois`
}

export function NewsPage() {
  const { news, loading, isAdmin, deleteNews, refetch } = useNews()
  const [showAdd, setShowAdd] = useState(false)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggle = (id: string) =>
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  return (
    <div style={{ padding: '20px 16px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <p style={{
          fontSize: 12, color: 'rgba(240,230,255,0.38)', margin: '0 0 2px',
          fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.03em',
        }}>
          Littérature & culture
        </p>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 26, color: '#f0e6ff', margin: 0, letterSpacing: '-0.02em',
        }}>
          Actualités
        </h1>
      </div>

      {/* Feed */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'rgba(240,230,255,0.3)' }}>
          <div style={{
            width: 32, height: 32, border: '2px solid rgba(192,132,252,0.2)',
            borderTopColor: '#c084fc', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto 12px',
          }} />
          Chargement…
        </div>
      ) : news.length === 0 ? (
        <EmptyNews isAdmin={isAdmin} onAdd={() => setShowAdd(true)} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 100 }}>
          {news.map((item, i) => (
            <NewsCard
              key={item.id}
              item={item}
              index={i}
              isAdmin={isAdmin}
              expanded={expanded.has(item.id)}
              onToggle={() => toggle(item.id)}
              onDelete={async () => { await deleteNews(item.id); refetch() }}
            />
          ))}
        </div>
      )}

      {/* Admin FAB */}
      {isAdmin && (
        <button
          onClick={() => setShowAdd(true)}
          title="Publier une actualité"
          style={{
            position: 'fixed', right: 20,
            bottom: 'calc(80px + env(safe-area-inset-bottom))',
            width: 52, height: 52, borderRadius: '50%', border: 'none',
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            color: '#fff', fontSize: 24, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 24px rgba(124,58,237,0.55), 0 1px 4px rgba(0,0,0,0.4)',
            zIndex: 90, transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            lineHeight: 1,
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.transform = 'scale(1.08)'
            el.style.boxShadow = '0 6px 28px rgba(124,58,237,0.7), 0 2px 6px rgba(0,0,0,0.4)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.transform = ''
            el.style.boxShadow = '0 4px 24px rgba(124,58,237,0.55), 0 1px 4px rgba(0,0,0,0.4)'
          }}
        >+</button>
      )}

      {showAdd && (
        <AddNewsModal onClose={() => { setShowAdd(false); refetch() }} />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes cardIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  )
}

// ── NewsCard ─────────────────────────────────────────────────────────────────

function NewsCard({
  item,
  index,
  isAdmin,
  expanded,
  onToggle,
  onDelete,
}: {
  item: News
  index: number
  isAdmin: boolean
  expanded: boolean
  onToggle: () => void
  onDelete: () => Promise<void>
}) {
  const cat = CATEGORY_CONFIG[item.category]
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return }
    setDeleting(true)
    await onDelete()
  }

  return (
    <div
      style={{
        background: 'rgba(240,230,255,0.03)',
        border: '1px solid rgba(240,230,255,0.07)',
        borderRadius: 20,
        overflow: 'hidden',
        animation: `cardIn 0.35s ${Math.min(index * 0.05, 0.4)}s ease both`,
        transition: 'border-color 0.2s',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(192,132,252,0.18)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(240,230,255,0.07)' }}
    >
      {/* Cover image */}
      {item.cover_url && (
        <div style={{ height: 180, overflow: 'hidden', position: 'relative' }}>
          <img
            src={item.cover_url}
            alt={item.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, transparent 50%, rgba(13,10,26,0.85) 100%)',
          }} />
          {/* Badge over image */}
          <div style={{ position: 'absolute', bottom: 12, left: 14 }}>
            <CategoryBadge category={item.category} />
          </div>
        </div>
      )}

      <div style={{ padding: '16px 18px 18px' }}>
        {/* Badge when no image */}
        {!item.cover_url && (
          <div style={{ marginBottom: 10 }}>
            <CategoryBadge category={item.category} />
          </div>
        )}

        {/* Title */}
        <div style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 18, color: '#f0e6ff', lineHeight: 1.3, marginBottom: 8,
        }}>
          {item.title}
        </div>

        {/* Meta */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          marginBottom: 12, flexWrap: 'wrap',
        }}>
          {item.author_name && (
            <span style={{
              fontSize: 12, color: cat.color,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
            }}>
              {item.author_name}
            </span>
          )}
          {item.author_name && (
            <span style={{ width: 3, height: 3, borderRadius: '50%', background: 'rgba(240,230,255,0.2)', flexShrink: 0 }} />
          )}
          <span style={{
            fontSize: 12, color: 'rgba(240,230,255,0.35)',
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {relativeDate(item.published_at)}
          </span>
        </div>

        {/* Content */}
        <div style={{
          fontSize: 14, color: 'rgba(240,230,255,0.65)',
          fontFamily: "'DM Sans', sans-serif", lineHeight: 1.65,
          ...(expanded ? {} : {
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
          } as React.CSSProperties),
        }}>
          {item.content}
        </div>

        {/* Lire plus / Réduire */}
        {item.content.length > 180 && (
          <button
            onClick={onToggle}
            style={{
              background: 'none', border: 'none', padding: '6px 0 0',
              color: 'rgba(192,132,252,0.7)', fontSize: 12,
              fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
              fontWeight: 600, letterSpacing: '0.02em',
            }}
          >
            {expanded ? '▲ Réduire' : '▼ Lire la suite'}
          </button>
        )}

        {/* Admin actions */}
        {isAdmin && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, gap: 8 }}>
            {confirmDelete ? (
              <>
                <button
                  onClick={() => setConfirmDelete(false)}
                  style={{
                    padding: '5px 12px', borderRadius: 8, border: '1px solid rgba(240,230,255,0.12)',
                    background: 'transparent', color: 'rgba(240,230,255,0.4)',
                    fontSize: 11, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Annuler
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  style={{
                    padding: '5px 12px', borderRadius: 8, border: '1px solid rgba(248,113,113,0.3)',
                    background: 'rgba(248,113,113,0.1)', color: '#f87171',
                    fontSize: 11, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {deleting ? '…' : 'Confirmer'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                style={{
                  padding: '5px 12px', borderRadius: 8, border: '1px solid rgba(248,113,113,0.2)',
                  background: 'transparent', color: 'rgba(248,113,113,0.5)',
                  fontSize: 11, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLButtonElement
                  el.style.background = 'rgba(248,113,113,0.08)'
                  el.style.color = '#f87171'
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLButtonElement
                  el.style.background = 'transparent'
                  el.style.color = 'rgba(248,113,113,0.5)'
                }}
              >
                Supprimer
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ── CategoryBadge ─────────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: NewsCategory }) {
  const cat = CATEGORY_CONFIG[category]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '4px 10px', borderRadius: 100,
      background: cat.bg, color: cat.color,
      fontSize: 11, fontWeight: 700,
      fontFamily: "'DM Sans', sans-serif",
      letterSpacing: '0.04em', border: `1px solid ${cat.color}33`,
    }}>
      {cat.label}
    </span>
  )
}

// ── EmptyNews ─────────────────────────────────────────────────────────────────

function EmptyNews({ isAdmin, onAdd }: { isAdmin: boolean; onAdd: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 24px', maxWidth: 320, margin: '0 auto' }}>
      <div style={{ fontSize: 52, marginBottom: 16, opacity: 0.35 }}>📰</div>
      <div style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 20, color: '#f0e6ff', marginBottom: 8,
      }}>
        Aucune actualité
      </div>
      <div style={{
        fontSize: 13, color: 'rgba(240,230,255,0.35)', lineHeight: 1.5,
        marginBottom: isAdmin ? 24 : 0,
      }}>
        Les actualités littéraires apparaîtront ici.
      </div>
      {isAdmin && (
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
          + Publier une actualité
        </button>
      )}
    </div>
  )
}
