import { useState, useEffect } from 'react'
import { fetchCover } from '@/lib/covers'
import type { Book } from '@/types/database'

export type CoverSize = 'sm' | 'md' | 'lg' | 'shelf' | 'grid'

const SIZES: Record<CoverSize, { w: number; h: number; fs: number; radius: number }> = {
  sm:    { w: 38,  h: 56,  fs: 7,  radius: 3 },
  md:    { w: 56,  h: 84,  fs: 9,  radius: 5 },
  lg:    { w: 130, h: 195, fs: 13, radius: 8 },
  shelf: { w: 30,  h: 130, fs: 7,  radius: 2 },
  grid:  { w: 0,   h: 0,   fs: 11, radius: 0 },
}

interface BookCoverProps {
  book: Book
  size?: CoverSize
  onClick?: () => void
  style?: React.CSSProperties
}

export function BookCover({ book, size = 'md', onClick, style }: BookCoverProps) {
  const s = SIZES[size]
  const isShelf = size === 'shelf'
  const isGrid = size === 'grid'

  const [imgSrc, setImgSrc] = useState<string | null>(book.cover_url ?? null)
  const [imgOk, setImgOk] = useState(false)

  useEffect(() => {
    setImgSrc(book.cover_url ?? null)
    setImgOk(false)
  }, [book.cover_url])

  useEffect(() => {
    if (imgSrc) return
    let alive = true
    fetchCover(book.title, book.author).then(url => {
      if (alive && url) setImgSrc(url)
    })
    return () => { alive = false }
  }, [book.title, book.author, imgSrc])

  const showImg = imgSrc && imgOk

  const containerStyle: React.CSSProperties = isGrid
    ? {
        width: '100%',
        aspectRatio: '2 / 3',
        borderRadius: 0,
        background: book.color || '#6d28d9',
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: 'none',
        ...style,
      }
    : {
        width: s.w,
        height: s.h,
        borderRadius: s.radius,
        background: book.color || '#6d28d9',
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0,
        boxShadow: isShelf
          ? '3px 0 6px rgba(0,0,0,0.5), inset -4px 0 8px rgba(0,0,0,0.25), inset 1px 0 2px rgba(255,255,255,0.1)'
          : '0 4px 16px rgba(0,0,0,0.4), inset 1px 0 2px rgba(255,255,255,0.1)',
        ...style,
      }

  return (
    <div onClick={onClick} style={containerStyle}>
      {imgSrc && (
        <img
          src={imgSrc}
          alt={book.title}
          onLoad={() => setImgOk(true)}
          onError={() => setImgOk(false)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: imgOk ? 1 : 0,
            transition: 'opacity 0.4s ease',
          }}
        />
      )}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: showImg
          ? 'linear-gradient(to right, rgba(255,255,255,0.06) 0%, transparent 30%, rgba(0,0,0,0.08) 100%)'
          : 'linear-gradient(to right, rgba(255,255,255,0.18) 0%, transparent 30%, rgba(0,0,0,0.15) 100%)',
        pointerEvents: 'none',
      }} />
      {!showImg && (
        isShelf ? (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            transform: 'rotate(180deg)',
            fontSize: s.fs,
            color: 'rgba(255,255,255,0.88)',
            fontWeight: 700,
            fontFamily: "'DM Sans', sans-serif",
            lineHeight: 1.2,
            padding: '4px 3px',
            overflow: 'hidden',
          }}>
            {book.title}
          </div>
        ) : (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 6,
            textAlign: 'center',
            gap: 4,
          }}>
            <div style={{
              fontSize: s.fs,
              color: 'rgba(255,255,255,0.95)',
              fontWeight: 700,
              lineHeight: 1.2,
              fontFamily: "'DM Sans', sans-serif",
              textShadow: '0 1px 4px rgba(0,0,0,0.5)',
            }}>
              {book.title.length > 28 ? book.title.slice(0, 26) + '…' : book.title}
            </div>
            {size !== 'sm' && (
              <div style={{ fontSize: s.fs - 2, color: 'rgba(255,255,255,0.6)', fontFamily: "'DM Sans', sans-serif" }}>
                {book.author.split(' ').pop()}
              </div>
            )}
          </div>
        )
      )}
    </div>
  )
}
