import { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const NAV_ITEMS = [
  { path: '/',         icon: '📚', label: 'Biblio'   },
  { path: '/stats',    icon: '📊', label: 'Stats'    },
  { path: '/news',     icon: '📰', label: 'News'     },
  { path: '/wishlist', icon: '✨', label: 'Wishlist' },
  { path: '/profile',  icon: '👤', label: 'Profil'   },
]

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()

  const hideFAB = location.pathname === '/stats' || location.pathname === '/news'

  const handleFAB = () => {
    if (location.pathname === '/') {
      // Trigger via location state — LibraryPage lisens for this
      navigate('/', { state: { addBook: true } })
    } else {
      navigate('/', { state: { addBook: true } })
    }
  }

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#0d0a1a',
      display: 'flex',
      flexDirection: 'column',
      paddingBottom: 'calc(68px + env(safe-area-inset-bottom))',
    }}>
      {/* Page content with transition */}
      <main
        key={location.pathname}
        style={{ flex: 1, overflowY: 'auto', animation: 'pageIn 0.22s ease' }}
      >
        {children}
      </main>

      {/* FAB — hidden on /stats and /news (news has its own admin FAB) */}
      {!hideFAB && (
        <button
          onClick={handleFAB}
          title="Ajouter un livre"
          style={{
            position: 'fixed',
            right: 20,
            bottom: 'calc(80px + env(safe-area-inset-bottom))',
            width: 52,
            height: 52,
            borderRadius: '50%',
            border: 'none',
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            color: '#fff',
            fontSize: 24,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 24px rgba(124,58,237,0.55), 0 1px 4px rgba(0,0,0,0.4)',
            zIndex: 90,
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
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
        >
          +
        </button>
      )}

      {/* Bottom navigation */}
      <nav style={{
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        height: 'calc(68px + env(safe-area-inset-bottom))',
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: 'rgba(10,7,22,0.95)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(192,132,252,0.1)',
        display: 'flex',
        alignItems: 'flex-start',
        zIndex: 100,
      }}>
        {NAV_ITEMS.map(item => {
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                flex: 1,
                height: 68,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                WebkitTapHighlightColor: 'transparent',
                padding: 0,
                transition: 'opacity 0.15s',
              }}
            >
              <div style={{
                width: 44,
                height: 32,
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: active ? 'rgba(192,132,252,0.18)' : 'transparent',
                transition: 'background 0.2s ease',
              }}>
                <span style={{
                  fontSize: 20,
                  filter: active ? 'none' : 'grayscale(0.3) opacity(0.5)',
                  transition: 'filter 0.2s, transform 0.15s',
                  display: 'block',
                  transform: active ? 'scale(1.1)' : 'scale(1)',
                }}>
                  {item.icon}
                </span>
              </div>
              <span style={{
                fontSize: 10,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: active ? 700 : 400,
                color: active ? '#c084fc' : 'rgba(240,230,255,0.3)',
                letterSpacing: '0.04em',
                transition: 'color 0.2s',
              }}>
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>

      <style>{`
        @keyframes pageIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: none; }
        }
      `}</style>
    </div>
  )
}
