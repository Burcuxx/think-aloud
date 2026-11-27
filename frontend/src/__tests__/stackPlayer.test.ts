import { describe, expect, it } from 'vitest'
import { COVER, type Face, useStackPlayer } from '@/composables/useStackPlayer'
import type { PlaySettings, TextBlock } from '@/types/deck'
import { createCard, DEFAULT_PLAY } from '@/utils/deck'

const cards = ['one', 'two', 'three'].map((t) => createCard(t))
/** First text block of a card, or the raw value for cover (null) / 'end'. */
const text = (c: Face | undefined) => (c && typeof c === 'object' ? (c.blocks[0] as TextBlock).text : c)
const play = (p: Partial<PlaySettings>): PlaySettings => ({ ...DEFAULT_PLAY, shuffle: false, ...p })

describe('reveal mode', () => {
  it('reveals, then deals the next card, then finishes', () => {
    const p = useStackPlayer(() => cards, () => play({ flow: 'reveal' }))
    expect(p.revealed.value).toBe(false)
    expect(p.position.value).toBe(0)
    expect(p.next()).toBe(true) // reveal "one"
    expect(text(p.current.value)).toBe('one')
    expect(p.position.value).toBe(1)
    expect(p.next()).toBe(false) // deal
    expect(p.revealed.value).toBe(false)
    expect(text(p.current.value)).toBe('two')
    p.next()
    p.next()
    p.next()
    p.next() // reveal + deal "three"
    expect(p.finished.value).toBe(true)
    expect(p.next()).toBe(false)
  })

  it('goes back to the previous card face-up', () => {
    const p = useStackPlayer(() => cards, () => play({ flow: 'reveal' }))
    p.next()
    p.next()
    p.prev()
    expect(text(p.current.value)).toBe('one')
    expect(p.revealed.value).toBe(true)
  })
})

describe('continuous mode', () => {
  it('starts on the cover and paints each prompt on the face turning towards the viewer', () => {
    const p = useStackPlayer(() => cards, () => play({ flow: 'continuous' }))
    expect(p.index.value).toBe(COVER)
    const visible = () => (p.turns.value % 2 === 0 ? p.faces.front : p.faces.back)
    expect(visible()).toBeNull()
    expect(p.next()).toBe(true)
    expect(text(visible())).toBe('one')
    p.next()
    expect(text(visible())).toBe('two')
    p.prev()
    expect(text(visible())).toBe('one')
    p.next()
    p.next()
    expect(p.next()).toBe(false)
    expect(visible()).toBe('end')
    expect(p.finished.value).toBe(true)
  })

  it('reset flips forward to the cover instead of spinning back', () => {
    const p = useStackPlayer(() => cards, () => play({ flow: 'continuous' }))
    p.next()
    p.next()
    const before = p.turns.value
    p.reset()
    expect(p.turns.value).toBe(before + 1)
    expect(p.turns.value % 2 === 0 ? p.faces.front : p.faces.back).toBeNull()
  })
})

describe('round settings', () => {
  it('skips empty cards and limits the draw count', () => {
    const withBlank = [...cards, createCard('')]
    const p = useStackPlayer(() => withBlank, () => play({ drawCount: 2 }))
    expect(p.total.value).toBe(2)
  })

  it('shuffles with the given random source', () => {
    const p = useStackPlayer(() => cards, () => play({ shuffle: true }), () => 0)
    expect(p.order.value.map(text)).toEqual(['two', 'three', 'one'])
  })
})
