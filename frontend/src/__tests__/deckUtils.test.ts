import { describe, expect, it } from 'vitest'
import { cardsFromLines, cloneDeck, createCard, createDeck, isCardEmpty, normalizeDeck, resizeCards } from '@/utils/deck'
import { toVideoEmbed } from '@/utils/media'

describe('cardsFromLines', () => {
  it('creates one card per non-empty line', () => {
    const cards = cardsFromLines('  apple \n\nbanana\r\ncherry\n')
    expect(cards).toHaveLength(3)
    expect(cards[0]!.blocks[0]).toMatchObject({ type: 'text', text: 'apple' })
  })
})

describe('resizeCards', () => {
  it('grows with blank cards', () => {
    const out = resizeCards([createCard('a')], 3)
    expect(out).toHaveLength(3)
    expect(out.slice(1).every(isCardEmpty)).toBe(true)
  })

  it('removes blank cards before filled ones when shrinking', () => {
    const a = createCard('a')
    const b = createCard('b')
    const out = resizeCards([a, createCard(), b, createCard()], 2)
    expect(out).toEqual([a, b])
  })

  it('trims filled cards from the end when there are not enough blanks', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((t) => createCard(t))
    expect(resizeCards([a!, b!, c!], 1)).toEqual([a])
  })
})

describe('cloneDeck / normalizeDeck', () => {
  it('gives every nested item a fresh id', () => {
    const deck = createDeck('Original')
    const copy = cloneDeck(deck)
    expect(copy.id).not.toBe(deck.id)
    expect(copy.stacks[0]!.id).not.toBe(deck.stacks[0]!.id)
    expect(copy.stacks[0]!.cards[0]!.id).not.toBe(deck.stacks[0]!.cards[0]!.id)
    expect(copy.title).toBe('Original (copy)')
  })

  it('fills missing theme and play fields on import', () => {
    const deck = normalizeDeck({ title: 'Old', theme: { faceBg: '#000000' } as never, stacks: [{ name: 'S', cards: [] } as never] })
    expect(deck.theme.faceBg).toBe('#000000')
    expect(deck.theme.font).toBe('lexend')
    expect(deck.play.flow).toBe('reveal')
    expect(deck.stacks[0]!.enabled).toBe(true)
  })
})

describe('toVideoEmbed', () => {
  it('handles YouTube, Vimeo and files', () => {
    expect(toVideoEmbed('https://www.youtube.com/watch?v=abc123')).toEqual({ kind: 'iframe', src: 'https://www.youtube-nocookie.com/embed/abc123' })
    expect(toVideoEmbed('https://youtu.be/xyz')).toEqual({ kind: 'iframe', src: 'https://www.youtube-nocookie.com/embed/xyz' })
    expect(toVideoEmbed('https://vimeo.com/12345')).toEqual({ kind: 'iframe', src: 'https://player.vimeo.com/video/12345' })
    expect(toVideoEmbed('https://example.com/clip.mp4')).toEqual({ kind: 'file', src: 'https://example.com/clip.mp4' })
    expect(toVideoEmbed('not a url')).toBeNull()
  })
})
