// Utilitaire de récupération de couvertures via Google Books API
// Cache en mémoire + localStorage pour éviter les requêtes répétées

const cache = new Map<string, string | null>()

// Hydrate depuis localStorage au démarrage
try {
  const stored = localStorage.getItem('bookly_cover_cache')
  if (stored) {
    const entries = JSON.parse(stored) as [string, string | null][]
    entries.forEach(([k, v]) => cache.set(k, v))
  }
} catch {}

function persistCache() {
  try {
    localStorage.setItem('bookly_cover_cache', JSON.stringify([...cache.entries()]))
  } catch {}
}

export async function fetchCover(title: string, author: string): Promise<string | null> {
  const key = `${title}||${author}`
  if (cache.has(key)) return cache.get(key) ?? null

  try {
    const q = encodeURIComponent(`${title} ${author}`)
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=1&fields=items(volumeInfo/imageLinks)`
    )
    const data = await res.json() as {
      items?: { volumeInfo: { imageLinks?: { thumbnail?: string; smallThumbnail?: string } } }[]
    }

    const links = data.items?.[0]?.volumeInfo?.imageLinks
    const raw = links?.thumbnail ?? links?.smallThumbnail ?? null
    // Force HTTPS + zoom 2 pour meilleure qualité
    const url = raw
      ? raw.replace('http://', 'https://').replace('zoom=1', 'zoom=2')
      : null

    cache.set(key, url)
    persistCache()
    return url
  } catch {
    cache.set(key, null)
    return null
  }
}
