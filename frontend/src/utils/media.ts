/**
 * Downscale an uploaded image and return it as a data URL.
 * Keeps decks small enough for browser storage in local mode; with a backend,
 * swap this for an upload to the CMS media library.
 */
export async function imageFileToDataUrl(file: File, maxSide = 1024, quality = 0.85): Promise<string> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return fileToDataUrl(file)
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return fileToDataUrl(file)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', quality)
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export type VideoEmbed = { kind: 'iframe'; src: string } | { kind: 'file'; src: string } | null

/** Turn a YouTube/Vimeo link into an embeddable URL; other URLs are treated as video files. */
export function toVideoEmbed(url: string): VideoEmbed {
  const trimmed = url.trim()
  if (!trimmed) return null
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }
  const host = parsed.hostname.replace(/^www\.|^m\./, '')
  if (host === 'youtu.be') {
    const id = parsed.pathname.slice(1)
    return id ? { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` } : null
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = parsed.searchParams.get('v') ?? parsed.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1]
    return id ? { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` } : null
  }
  if (host === 'vimeo.com') {
    const id = parsed.pathname.match(/\/(\d+)/)?.[1]
    return id ? { kind: 'iframe', src: `https://player.vimeo.com/video/${id}` } : null
  }
  return { kind: 'file', src: trimmed }
}
