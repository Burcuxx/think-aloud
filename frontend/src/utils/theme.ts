import type { BackPattern, CardShape, DeckTheme } from '@/types/deck'
import { fontStack } from './fonts'

export const SHAPE_RATIO: Record<CardShape, string> = {
  portrait: '5 / 7',
  square: '1 / 1',
  landscape: '7 / 5',
}

/** Theme → CSS custom properties consumed by the card components. */
export function themeVars(theme: DeckTheme): Record<string, string> {
  return {
    '--card-font': fontStack(theme.font),
    '--card-fs': String(theme.fontSize),
    '--card-fw': String(theme.fontWeight),
    '--card-align': theme.textAlign,
    '--face-bg': theme.faceBg,
    '--face-text': theme.faceText,
    '--back-bg': theme.backBg,
    '--back-text': theme.backText,
    '--page-bg': theme.pageBg,
    '--deck-accent': theme.accent,
    '--card-radius': `${theme.radius}px`,
    '--card-ratio': SHAPE_RATIO[theme.shape],
    '--flip-ms': `${theme.flipMs}ms`,
  }
}

export const PATTERN_LABELS: Record<BackPattern, string> = {
  none: 'Plain',
  dots: 'Dots',
  stripes: 'Stripes',
  grid: 'Grid',
  waves: 'Waves',
}

/** Pick black or white text for a given background (for small UI chips). */
export function readableOn(hex: string): string {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i)
  if (!m) return '#000'
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16) / 255) as [number, number, number]
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return lum > 0.55 ? '#111' : '#fff'
}
