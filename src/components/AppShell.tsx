import { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const NAV_ITEMS = [
  { path: '/',         icon: '📚', label: 'Biblio'   },
  { path: '/stats',    icon: '📊', label: 'Stats'    },
  { path: '/wishlist', icon: '✨', label: 'Wishlist' },
  { path: '/profile',  icon: '👤', label: 'Profil'   },
]

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#0d0a1a',
      display: 'flex',
      flexDirection: 'column',
      // Évite que le contenu passe sous la bottom nav sur iOS
      paddingBottom: 'calc(64px + env(safe-area-inset-bottom))',
    }}>
      {/* Contenu de la page */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        {children}
      </main>

      {/* Bottom navigation */}
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'calc(64px + env(safe-area-inset-bottom))',
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: 'rgba(13,10,26,0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(192,132,252,0.12)',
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
                height: 64,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                color: active ? '#c084fc' : 'rgba(240,230,255,0.35)',
                transition: 'color 0.2s ease',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <span style={{ fontSize: 22 }}>{item.icon}</span>
              <span style={{
                fontSize: 10,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: active ? 700 : 400,
                letterSpacing: '0.04em',
              }}>
                {item.label}
              </span>
              {active && (
                <div style={{
                  position: 'absolute',
                  bottom: 'calc(64px + env(safe-area-inset-bottom) - 2px)',
                  width: 24,
                  height: 2,
                  borderRadius: 1,
                  background: '#c084fc',
                  boxShadow: '0 0 8px #c084fc88',
                }} />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
