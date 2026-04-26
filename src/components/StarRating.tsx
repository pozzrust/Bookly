import { useState } from 'react'

interface StarRatingProps {
  rating: number
  onRate?: (rating: number) => void
  size?: number
}

export function StarRating({ rating, onRate, size = 16 }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null)

  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          onClick={() => onRate?.(i)}
          onMouseEnter={() => onRate && setHover(i)}
          onMouseLeave={() => setHover(null)}
          style={{
            fontSize: size,
            lineHeight: 1,
            cursor: onRate ? 'pointer' : 'default',
            color: i <= (hover ?? rating) ? '#fbbf24' : 'rgba(240,230,255,0.15)',
            transition: 'color 0.15s, transform 0.1s',
            transform: onRate && hover === i ? 'scale(1.3)' : 'scale(1)',
            display: 'inline-block',
          }}
        >
          ★
        </span>
      ))}
    </div>
  )
}
