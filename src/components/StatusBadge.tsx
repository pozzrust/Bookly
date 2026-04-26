import type { BookStatus } from '@/types/database'

export const STATUS_COLORS: Record<BookStatus, string> = {
  'read': '#7de8a0',
  'reading': '#c084fc',
  'to-read': 'rgba(240,230,255,0.4)',
}

export const STATUS_LABELS: Record<BookStatus, string> = {
  'read': 'Lu ✓',
  'reading': 'En cours',
  'to-read': 'À lire',
}

interface StatusBadgeProps {
  status: BookStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span style={{
      fontSize: 11,
      fontWeight: 700,
      padding: '3px 10px',
      borderRadius: 100,
      background: STATUS_COLORS[status] + '22',
      color: STATUS_COLORS[status],
      border: `1px solid ${STATUS_COLORS[status]}55`,
      fontFamily: "'DM Sans', sans-serif",
      letterSpacing: '0.04em',
      whiteSpace: 'nowrap',
    }}>
      {STATUS_LABELS[status]}
    </span>
  )
}
