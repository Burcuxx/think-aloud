import { reactive, watch } from 'vue'
import { ensureFontLoaded } from '@/utils/fonts'

/**
 * Visitor accessibility preferences, applied as classes on <html> (styles in
 * src/styles/accessibility.css) and remembered in this browser.
 */
export interface A11ySettings {
  /** Text size multiplier, 1 = default. */
  textScale: number
  greyscale: boolean
  highContrast: boolean
  invert: boolean
  lightBackground: boolean
  underlineLinks: boolean
  readableFont: boolean
  reduceMotion: boolean
}

export type A11yToggle = Exclude<keyof A11ySettings, 'textScale'>

export const TEXT_SCALE = { min: 0.9, max: 1.6, step: 0.1 }

const DEFAULTS: A11ySettings = {
  textScale: 1,
  greyscale: false,
  highContrast: false,
  invert: false,
  lightBackground: false,
  underlineLinks: false,
  readableFont: false,
  reduceMotion: false,
}

const CLASS_FOR: Record<A11yToggle, string> = {
  greyscale: 'a11y-greyscale',
  highContrast: 'a11y-contrast',
  invert: 'a11y-invert',
  lightBackground: 'a11y-light',
  underlineLinks: 'a11y-underline',
  readableFont: 'a11y-readable',
  reduceMotion: 'a11y-reduce-motion',
}

const STORAGE_KEY = 'think-aloud:a11y'

export function clampScale(value: number): number {
  const rounded = Math.round(value * 10) / 10
  return Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, rounded))
}

function load(): A11ySettings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<A11ySettings>
    return { ...DEFAULTS, ...saved, textScale: clampScale(saved.textScale ?? 1) }
  } catch {
    return { ...DEFAULTS }
  }
}

const settings = reactive<A11ySettings>(load())

function apply() {
  const root = document.documentElement
  for (const [key, cls] of Object.entries(CLASS_FOR) as [A11yToggle, string][]) root.classList.toggle(cls, settings[key])
  root.style.fontSize = settings.textScale === 1 ? '' : `${settings.textScale * 100}%`
  if (settings.readableFont) ensureFontLoaded('atkinson')
}

let started = false

/** Call once at startup, before the app mounts, so there is no flash of the default look. */
export function initAccessibility() {
  if (started || typeof document === 'undefined') return
  started = true
  apply()
  watch(
    settings,
    () => {
      apply()
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      } catch {
        // Storage blocked: settings still work for this visit.
      }
    },
    { deep: true },
  )
}

export function useAccessibility() {
  const isCustomised = () => (Object.keys(DEFAULTS) as (keyof A11ySettings)[]).some((k) => settings[k] !== DEFAULTS[k])
  return {
    settings,
    isCustomised,
    changeText(delta: number) {
      settings.textScale = clampScale(settings.textScale + delta)
    },
    toggle(key: A11yToggle) {
      settings[key] = !settings[key]
      // Inverting and high contrast fight each other; keep one.
      if (key === 'invert' && settings.invert) settings.highContrast = false
      if (key === 'highContrast' && settings.highContrast) settings.invert = false
    },
    reset() {
      Object.assign(settings, DEFAULTS)
    },
  }
}
