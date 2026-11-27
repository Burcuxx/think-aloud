import { defineStore } from 'pinia'
import { ref } from 'vue'
import { deckRepository } from '@/api/decks'
import type { Deck } from '@/types/deck'
import { cloneDeck, createDeck, normalizeDeck } from '@/utils/deck'

const SAVE_DELAY_MS = 500

export const useDecksStore = defineStore('decks', () => {
  const decks = ref<Deck[]>([])
  const loaded = ref(false)
  const saving = ref(false)
  const saveError = ref<string | null>(null)
  const timers = new Map<string, ReturnType<typeof setTimeout>>()

  async function load(force = false) {
    if (loaded.value && !force) return
    decks.value = await deckRepository.list()
    loaded.value = true
  }

  function byId(id: string): Deck | undefined {
    return decks.value.find((d) => d.id === id)
  }

  async function persist(deck: Deck) {
    saving.value = true
    try {
      await deckRepository.save(JSON.parse(JSON.stringify(deck)) as Deck)
      saveError.value = null
    } catch (err) {
      saveError.value = err instanceof Error ? err.message : 'Could not save'
    } finally {
      saving.value = false
    }
  }

  /** Debounced save, called by the editor whenever the deck changes. */
  function scheduleSave(id: string) {
    const deck = byId(id)
    if (!deck) return
    deck.updatedAt = new Date().toISOString()
    clearTimeout(timers.get(id))
    timers.set(
      id,
      setTimeout(() => {
        timers.delete(id)
        void persist(deck)
      }, SAVE_DELAY_MS),
    )
  }

  async function add(deck: Deck): Promise<Deck> {
    decks.value.unshift(deck)
    await persist(deck)
    return deck
  }

  const create = (title?: string) => add(createDeck(title))

  async function duplicate(id: string) {
    const source = byId(id)
    return source ? add(cloneDeck(source)) : undefined
  }

  async function remove(id: string) {
    clearTimeout(timers.get(id))
    decks.value = decks.value.filter((d) => d.id !== id)
    await deckRepository.remove(id)
  }

  function exportJson(id: string): string | null {
    const deck = byId(id)
    return deck ? JSON.stringify(deck, null, 2) : null
  }

  /** Import a deck exported from Think Aloud. Always gets a fresh id so it never overwrites. */
  async function importJson(json: string): Promise<Deck> {
    const parsed = normalizeDeck(JSON.parse(json) as Partial<Deck>)
    return add(cloneDeck(parsed, parsed.title))
  }

  return { decks, loaded, saving, saveError, load, byId, scheduleSave, create, duplicate, remove, exportJson, importJson }
})
