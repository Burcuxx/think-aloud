import type { BlockType, CardBlock, Deck, DeckTheme, PlaySettings, PromptCard, Stack } from '@/types/deck'
import { uid } from './id'

export const DEFAULT_THEME: DeckTheme = {
  font: 'lexend',
  fontSize: 2,
  fontWeight: 600,
  textAlign: 'center',
  faceBg: '#ffffff',
  faceText: '#2b3189',
  backBg: '#2b3189',
  backText: '#ffffff',
  backPattern: 'dots',
  pageBg: '#eef4fb',
  accent: '#1a9de1',
  radius: 18,
  shape: 'portrait',
  flipAxis: 'y',
  flipMs: 600,
}

export const DEFAULT_PLAY: PlaySettings = {
  flow: 'reveal',
  shuffle: true,
  drawCount: 0,
  timerSeconds: 0,
  showNotes: false,
  showProgress: true,
}

export interface ThemePreset {
  name: string
  theme: Partial<DeckTheme>
}

export const THEME_PRESETS: ThemePreset[] = [
  { name: 'Think Aloud', theme: { ...DEFAULT_THEME } },
  {
    name: 'Sky & berry',
    theme: { font: 'lexend', faceBg: '#f4f9fe', faceText: '#2b3189', backBg: '#9d50a0', backText: '#ffffff', backPattern: 'waves', pageBg: '#f3ecf7', accent: '#9d50a0' },
  },
  {
    name: 'Chalkboard',
    theme: { font: 'patrick', faceBg: '#2f3e36', faceText: '#f5f1e6', backBg: '#1f2a24', backText: '#e8d9a8', backPattern: 'grid', pageBg: '#16201b', accent: '#e8d9a8', fontWeight: 400 },
  },
  {
    name: 'Pastel',
    theme: { font: 'fredoka', faceBg: '#fff7ed', faceText: '#7c2d12', backBg: '#f9a8d4', backText: '#831843', backPattern: 'waves', pageBg: '#fdf2f8', accent: '#db2777', radius: 28 },
  },
  {
    name: 'Ocean',
    theme: { font: 'nunito', faceBg: '#f0f9ff', faceText: '#0c4a6e', backBg: '#0369a1', backText: '#e0f2fe', backPattern: 'stripes', pageBg: '#e0f2fe', accent: '#0369a1' },
  },
  {
    name: 'High contrast',
    theme: { font: 'atkinson', faceBg: '#ffffff', faceText: '#000000', backBg: '#000000', backText: '#ffde00', backPattern: 'none', pageBg: '#ffffff', accent: '#000000', fontWeight: 700, radius: 8 },
  },
  {
    name: 'Night',
    theme: { font: 'lexend', faceBg: '#1e1b4b', faceText: '#e0e7ff', backBg: '#f59e0b', backText: '#1e1b4b', backPattern: 'dots', pageBg: '#0f0d2e', accent: '#f59e0b' },
  },
]

export function createBlock(type: BlockType): CardBlock {
  const id = uid('blk')
  switch (type) {
    case 'text':
      return { id, type, text: '' }
    case 'image':
      return { id, type, src: '', alt: '' }
    case 'audio':
      return { id, type, src: '', label: '' }
    case 'video':
      return { id, type, src: '' }
  }
}

export function createCard(text = ''): PromptCard {
  return { id: uid('card'), blocks: [{ id: uid('blk'), type: 'text', text }] }
}

export function createStack(name = 'Stack', cards: PromptCard[] = []): Stack {
  return { id: uid('stack'), name, enabled: true, backLabel: '?', cards }
}

export function createDeck(title = 'Untitled deck'): Deck {
  const now = new Date().toISOString()
  return {
    id: uid('deck'),
    title,
    description: '',
    level: '',
    tags: [],
    theme: { ...DEFAULT_THEME },
    play: { ...DEFAULT_PLAY },
    stacks: [createStack('Prompts', [createCard(), createCard(), createCard()])],
    createdAt: now,
    updatedAt: now,
  }
}

/** Parse "one prompt per line" input into cards, skipping blank lines. */
export function cardsFromLines(input: string): PromptCard[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => createCard(line))
}

export function isCardEmpty(card: PromptCard): boolean {
  return card.blocks.every((b) => (b.type === 'text' ? !b.text.trim() : !b.src.trim()))
}

/**
 * Grow or shrink a stack to exactly `count` cards. New cards are blank.
 * When shrinking, blank cards are removed first so typed prompts survive.
 */
export function resizeCards(cards: PromptCard[], count: number): PromptCard[] {
  const target = Math.max(0, Math.floor(count))
  if (cards.length <= target) {
    return [...cards, ...Array.from({ length: target - cards.length }, () => createCard())]
  }
  let toRemove = cards.length - target
  const kept: PromptCard[] = []
  for (let i = cards.length - 1; i >= 0; i--) {
    const card = cards[i]!
    if (toRemove > 0 && isCardEmpty(card)) {
      toRemove--
      continue
    }
    kept.unshift(card)
  }
  return kept.slice(0, target)
}

/** Deep copy with fresh ids, for "duplicate deck". */
export function cloneDeck(deck: Deck, title = `${deck.title} (copy)`): Deck {
  const now = new Date().toISOString()
  const copy: Deck = JSON.parse(JSON.stringify(deck))
  copy.id = uid('deck')
  copy.title = title
  copy.createdAt = now
  copy.updatedAt = now
  for (const stack of copy.stacks) {
    stack.id = uid('stack')
    for (const card of stack.cards) {
      card.id = uid('card')
      for (const block of card.blocks) block.id = uid('blk')
    }
  }
  return copy
}

/** Fill in fields missing from older or imported decks. */
export function normalizeDeck(raw: Partial<Deck>): Deck {
  const base = createDeck(raw.title ?? 'Imported deck')
  return {
    ...base,
    ...raw,
    id: raw.id ?? base.id,
    theme: { ...DEFAULT_THEME, ...(raw.theme ?? {}) },
    play: { ...DEFAULT_PLAY, ...(raw.play ?? {}) },
    tags: raw.tags ?? [],
    stacks: (raw.stacks ?? base.stacks).map((s) => ({
      ...createStack(s.name),
      ...s,
      cards: (s.cards ?? []).map((c) => ({ ...c, id: c.id ?? uid('card'), blocks: c.blocks ?? [] })),
    })),
  }
}
