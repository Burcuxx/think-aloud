import type { Deck } from '@/types/deck'
import { sampleDecks } from '@/mocks/decks'
import { normalizeDeck } from '@/utils/deck'

/**
 * Teacher-made decks, stored in the browser for now. When there is a backend,
 * replace these bodies with API calls; the store only uses this object.
 */
const STORAGE_KEY = 'think-aloud:decks:v1'

function read(): Deck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      const seeded = sampleDecks()
      write(seeded)
      return seeded
    }
    return (JSON.parse(raw) as Partial<Deck>[]).map(normalizeDeck)
  } catch {
    return sampleDecks()
  }
}

function write(decks: Deck[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(decks))
  } catch (err) {
    // Usually the ~5 MB quota, from large uploaded images or audio.
    throw new Error('Browser storage is full. Try smaller images or audio, or remove unused decks.', { cause: err })
  }
}

export const deckRepository = {
  async list(): Promise<Deck[]> {
    return read()
  },

  async save(deck: Deck): Promise<void> {
    const decks = read()
    const i = decks.findIndex((d) => d.id === deck.id)
    if (i === -1) decks.unshift(deck)
    else decks[i] = deck
    write(decks)
  },

  async remove(id: string): Promise<void> {
    write(read().filter((d) => d.id !== id))
  },
}
