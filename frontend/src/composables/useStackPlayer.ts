import { computed, reactive, ref } from 'vue'
import type { PlaySettings, PromptCard } from '@/types/deck'
import { isCardEmpty } from '@/utils/deck'
import { shuffled } from '@/utils/shuffle'

/** Content painted on a continuous-mode face: null = cover, 'end' = finished. */
export type Face = PromptCard | 'end' | null

/** Index used for the face-down cover (continuous mode, before the first flip). */
export const COVER = -1

/**
 * Play state for a single stack.
 *
 * reveal mode:     index = card on top of the pile, `revealed` = flipped face-up.
 *                  click 1 reveals, click 2 deals the next face-down card.
 * continuous mode: one card that flips on every click; each flip paints the next
 *                  prompt on the face turning towards the viewer. `faces` holds
 *                  what is painted on the front and back.
 *
 * In both modes index === total means the stack is finished.
 */
export function useStackPlayer(getCards: () => PromptCard[], getPlay: () => PlaySettings, random: () => number = Math.random) {
  const order = ref<PromptCard[]>([])
  const index = ref(0)
  const revealed = ref(false)
  const turns = ref(0)
  const faces = reactive<{ front: Face; back: Face }>({ front: null, back: null })

  const total = computed(() => order.value.length)
  const continuous = computed(() => getPlay().flow === 'continuous')
  const finished = computed(() => index.value >= total.value)
  const current = computed(() => order.value[index.value] ?? null)
  const showingPrompt = computed(() => (continuous.value ? index.value >= 0 && !finished.value : revealed.value && !finished.value))
  /** 1-based position for "3 / 10" progress labels; 0 before the first card is shown. */
  const position = computed(() => Math.min(total.value, continuous.value ? index.value + 1 : index.value + (revealed.value ? 1 : 0)))

  function reset() {
    const play = getPlay()
    let cards = getCards().filter((c) => !isCardEmpty(c))
    if (play.shuffle) cards = shuffled(cards, random)
    if (play.drawCount > 0) cards = cards.slice(0, play.drawCount)
    order.value = cards
    revealed.value = false
    if (continuous.value) {
      // Flip forward to the cover rather than spinning back through every turn.
      moveTo(COVER, turns.value + 1)
    } else {
      index.value = 0
      turns.value = 0
    }
  }

  function moveTo(nextIndex: number, nextTurns: number) {
    index.value = nextIndex
    turns.value = nextTurns
    const face: Face = nextIndex === COVER ? null : (order.value[nextIndex] ?? 'end')
    if (nextTurns % 2 === 0) faces.front = face
    else faces.back = face
  }

  /** Advance one step. Returns true when a new prompt became visible. */
  function next(): boolean {
    if (continuous.value) {
      if (finished.value) return false
      moveTo(index.value + 1, turns.value + 1)
      return !finished.value
    }
    if (finished.value) return false
    if (!revealed.value) {
      revealed.value = true
      return true
    }
    index.value++
    revealed.value = false
    return false
  }

  function prev(): void {
    if (continuous.value) {
      if (index.value > COVER) moveTo(index.value - 1, turns.value - 1)
      return
    }
    if (index.value > 0) {
      index.value--
      revealed.value = true
    } else {
      revealed.value = false
    }
  }

  reset()

  return { order, index, revealed, turns, faces, total, finished, current, showingPrompt, position, reset, next, prev }
}
