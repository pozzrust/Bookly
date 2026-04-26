import { useReadingTimer } from '@/hooks/useReadingTimer'
import type { Book } from '@/types/database'

function fmt(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

interface Props {
  book: Book
  onStop: (elapsedSeconds: number) => void
}

export function ReadingTimerWidget({ book, onStop }: Props) {
  const { activeBookId, isPaused, elapsedSeconds, start, pause, resume, stop } = useReadingTimer()

  const isActive = activeBookId === book.id
  const isOtherActive = activeBookId !== null && activeBookId !== book.id

  if (isOtherActive) return null

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation()
    onStop(stop())
  }

  const btn = (onClick: (e: React.MouseEvent) => void, title: string, color: string, content: React.ReactNode) => (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: `${color}18`, border: `1px solid ${color}44`,
        borderRadius: 8, width: 28, height: 28, cursor: 'pointer',
        color, fontSize: 12, display: 'flex', alignItems: 'center',
        justifyContent: 'center', transition: 'background 0.15s', flexShrink: 0,
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${color}30` }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = `${color}18` }}
    >
      {content}
    </button>
  )

  return (
    <div
      onClick={e => e.stopPropagation()}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        marginTop: 8, padding: '6px 10px', borderRadius: 10,
        background: isActive ? 'rgba(124,58,237,0.12)' : 'rgba(240,230,255,0.03)',
        border: `1px solid ${isActive ? 'rgba(192,132,252,0.3)' : 'rgba(240,230,255,0.07)'}`,
        transition: 'all 0.2s ease',
      }}
    >
      {isActive ? (
        <>
          <span style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700,
            color: isPaused ? 'rgba(192,132,252,0.6)' : '#c084fc',
            letterSpacing: '0.08em', minWidth: 44,
          }}>
            {fmt(elapsedSeconds)}
          </span>
          {btn(
            e => { e.stopPropagation(); isPaused ? resume() : pause() },
            isPaused ? 'Reprendre' : 'Pause',
            '#c084fc',
            isPaused ? '▶' : '⏸'
          )}
          {btn(handleStop, 'Arrêter', '#f87171', '⏹')}
        </>
      ) : (
        <button
          onClick={e => { e.stopPropagation(); start(book.id) }}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'rgba(192,132,252,0.65)', fontSize: 11,
            fontFamily: "'DM Sans', sans-serif",
            display: 'flex', alignItems: 'center', gap: 5, padding: 0,
            letterSpacing: '0.04em',
          }}
        >
          <span style={{ fontSize: 9 }}>▶</span> Démarrer
        </button>
      )}
    </div>
  )
}
