import type { FontKey } from '@/types/deck'

interface FontOption {
  key: FontKey
  label: string
  stack: string
  /** Google Fonts family query, or a full stylesheet URL for fonts hosted elsewhere. */
  google?: string
  href?: string
  hint: string
}

export const FONTS: FontOption[] = [
  { key: 'lexend', label: 'Lexend', stack: "'Lexend', system-ui, sans-serif", google: 'Lexend:wght@400;600;700', hint: 'Designed for reading fluency' },
  { key: 'atkinson', label: 'Atkinson Hyperlegible', stack: "'Atkinson Hyperlegible', system-ui, sans-serif", google: 'Atkinson+Hyperlegible:wght@400;700', hint: 'High legibility, low vision friendly' },
  { key: 'nunito', label: 'Nunito', stack: "'Nunito', system-ui, sans-serif", google: 'Nunito:wght@400;600;700', hint: 'Soft and friendly' },
  { key: 'fredoka', label: 'Fredoka', stack: "'Fredoka', system-ui, sans-serif", google: 'Fredoka:wght@400;600;700', hint: 'Playful, great for young learners' },
  { key: 'patrick', label: 'Patrick Hand', stack: "'Patrick Hand', 'Comic Sans MS', cursive", google: 'Patrick+Hand', hint: 'Handwritten look' },
  { key: 'merriweather', label: 'Merriweather', stack: "'Merriweather', Georgia, serif", google: 'Merriweather:wght@400;700', hint: 'Classic serif for older learners' },
  { key: 'opendyslexic', label: 'OpenDyslexic', stack: "'OpenDyslexic', system-ui, sans-serif", href: 'https://fonts.cdnfonts.com/css/opendyslexic', hint: 'Weighted letters for dyslexic readers' },
  { key: 'system', label: 'System default', stack: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', hint: 'No download needed' },
]

export function fontStack(key: FontKey): string {
  return (FONTS.find((f) => f.key === key) ?? FONTS[0]!).stack
}

const loaded = new Set<FontKey>()

/** Inject the stylesheet for a font the first time it is used. */
export function ensureFontLoaded(key: FontKey): void {
  if (loaded.has(key) || typeof document === 'undefined') return
  const font = FONTS.find((f) => f.key === key)
  loaded.add(key)
  const href = font?.href ?? (font?.google ? `https://fonts.googleapis.com/css2?family=${font.google}&display=swap` : null)
  if (!href) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  document.head.appendChild(link)
}
