export interface BookSearchResult {
  id: string
  title: string
  authors: string[]
  publishedDate: string
  categories: string[]
  pageCount: number
  coverUrl: string | null
  isbn: string | null
  description: string
}

export class BookSearchError extends Error {
  constructor(
    message: string,
    public readonly kind: 'network' | 'api' | 'empty',
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'BookSearchError'
  }
}

const GENRE_MAP: Record<string, string> = {
  'young adult fiction': 'YA',
  'juvenile fiction': 'YA',
  'romance': 'Romance',
  'fantasy': 'Fantasy YA',
  'fantasy fiction': 'Fantasy YA',
  'science fiction': 'Thriller',
  'mystery': 'Thriller',
  'thriller': 'Thriller',
  'horror': 'Thriller',
  'comics & graphic novels': 'Manga',
  'manga': 'Manga',
  'classics': 'Classique',
  'literary collections': 'Classique',
  'fiction': 'Romance',
}

export function mapCategory(categories: string[]): string {
  for (const cat of categories) {
    const lower = cat.toLowerCase()
    for (const [key, genre] of Object.entries(GENRE_MAP)) {
      if (lower.includes(key)) return genre
    }
  }
  return 'Autre'
}

type GBItem = {
  id: string
  volumeInfo: {
    title?: string
    authors?: string[]
    publishedDate?: string
    categories?: string[]
    pageCount?: number
    description?: string
    imageLinks?: { thumbnail?: string; smallThumbnail?: string }
    industryIdentifiers?: { type: string; identifier: string }[]
  }
}

function mapItem(item: GBItem): BookSearchResult {
  const v = item.volumeInfo
  const raw = v.imageLinks?.thumbnail ?? v.imageLinks?.smallThumbnail ?? null
  return {
    id: item.id,
    title: v.title ?? 'Titre inconnu',
    authors: v.authors ?? [],
    publishedDate: v.publishedDate ?? '',
    categories: v.categories ?? [],
    pageCount: v.pageCount ?? 0,
    coverUrl: raw
      ? raw.replace('http://', 'https://').replace('zoom=1', 'zoom=2')
      : null,
    isbn: v.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier
      ?? v.industryIdentifiers?.find(i => i.type === 'ISBN_10')?.identifier
      ?? null,
    description: v.description ?? '',
  }
}

async function fetchGB(q: string): Promise<BookSearchResult[]> {
  const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY as string
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=20&key=${apiKey}`

  let res: Response
  try {
    res = await fetch(url)
  } catch (cause) {
    console.error('[GoogleBooks] Network error:', cause)
    throw new BookSearchError(
      'Impossible de joindre Google Books (pas de connexion ou requête bloquée).',
      'network',
    )
  }

  if (!res.ok) {
    console.error(`[GoogleBooks] API returned HTTP ${res.status}`)
    throw new BookSearchError(
      `L'API Google Books a répondu avec une erreur (HTTP ${res.status}). Réessayez dans quelques instants.`,
      'api',
      res.status,
    )
  }

  const data = await res.json() as { items?: GBItem[] }
  return (data.items ?? []).map(mapItem)
}

export async function searchBooks(title: string, author?: string): Promise<BookSearchResult[]> {
  const t = title.trim()
  const a = author?.trim() ?? ''

  if (!t && !a) return []

  let q: string
  if (t && a) {
    q = `intitle:${t}+inauthor:${a}`
  } else if (a) {
    q = `inauthor:${a}`
  } else {
    q = `intitle:${t}`
  }

  const results = await fetchGB(q)

  // Si titre seul et < 3 résultats, tente aussi inauthor pour couvrir les recherches par nom d'auteur
  if (t && !a && results.length < 3) {
    try {
      const byAuthor = await fetchGB(`inauthor:${t}`)
      const seen = new Set(results.map(r => r.id))
      for (const r of byAuthor) {
        if (!seen.has(r.id)) {
          seen.add(r.id)
          results.push(r)
        }
      }
    } catch {
      // échec non-fatal
    }
  }

  if (results.length === 0) {
    throw new BookSearchError('Aucun résultat trouvé pour cette recherche.', 'empty')
  }

  return results
}
