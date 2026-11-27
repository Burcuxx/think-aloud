import type { Deck, PromptCard } from '@/types/deck'
import { createCard, createStack, DEFAULT_PLAY, DEFAULT_THEME, THEME_PRESETS } from '@/utils/deck'
import { uid } from '@/utils/id'

const preset = (name: string) => THEME_PRESETS.find((p) => p.name === name)!.theme

/** Small illustrated tile as an inline SVG, so the samples work offline. */
function picture(emoji: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" rx="24" fill="${bg}"/><text x="200" y="190" font-size="150" text-anchor="middle">${emoji}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function pictureCard(emoji: string, bg: string, alt: string, question: string): PromptCard {
  return {
    id: uid('card'),
    blocks: [
      { id: uid('blk'), type: 'image', src: picture(emoji, bg), alt },
      { id: uid('blk'), type: 'text', text: question },
    ],
  }
}

const lines = (...items: string[]) => items.map((t) => createCard(t))

export function sampleDecks(): Deck[] {
  const now = new Date().toISOString()
  return [
    {
      id: uid('deck'),
      title: 'Would you rather…?',
      description: 'Quick-fire speaking warm-up. Students answer and give one reason.',
      level: 'A2–B1',
      tags: ['warm-up', 'speaking', 'opinions'],
      theme: { ...DEFAULT_THEME },
      play: { ...DEFAULT_PLAY, timerSeconds: 45 },
      stacks: [
        {
          ...createStack('Questions'),
          backLabel: '🤔',
          cards: lines(
            'Would you rather live by the sea or in the mountains?',
            'Would you rather be able to fly or be invisible?',
            'Would you rather read the book or watch the film?',
            'Would you rather travel to the past or to the future?',
            'Would you rather have a cat or a dog?',
            'Would you rather speak every language or play every instrument?',
            'Would you rather never use social media again or never watch TV again?',
            'Would you rather work from home or in an office?',
          ),
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('deck'),
      title: 'Story builder',
      description: 'Flip one card from each stack and tell a short story in the past tense. Toggle stacks on and off to change the difficulty.',
      level: 'B1',
      tags: ['storytelling', 'past simple', 'pair work'],
      theme: { ...DEFAULT_THEME, ...preset('Sky & berry'), fontSize: 1.7 },
      play: { ...DEFAULT_PLAY, flow: 'reveal' },
      stacks: [
        { ...createStack('Who?'), backLabel: 'WHO', color: '#9d50a0', cards: lines('a retired astronaut', 'your best friend', 'a nervous chef', 'a talking parrot', 'a famous footballer', 'a lost tourist') },
        { ...createStack('Where?'), backLabel: 'WHERE', color: '#1a9de1', cards: lines('in a crowded lift', 'at a wedding', 'on a night bus', 'in a tiny bookshop', 'on top of a mountain', 'at the airport') },
        { ...createStack('What happened?'), backLabel: 'WHAT', color: '#2b3189', cards: lines('lost something important', 'met someone unexpected', 'heard a strange noise', 'won a prize', 'got completely lost', 'found a secret door') },
        { ...createStack('Twist'), backLabel: '⚡', color: '#13a2e8', enabled: false, cards: lines('…but it was all a dream', '…and then the lights went out', '…but nobody believed them', '…and it started to snow') },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('deck'),
      title: 'Picture talk',
      description: 'Describe the picture: who, where, what is happening, how do they feel?',
      level: 'A1–A2',
      tags: ['images', 'describing', 'present continuous'],
      theme: { ...DEFAULT_THEME, ...preset('Ocean'), fontSize: 1.4, shape: 'landscape' },
      play: { ...DEFAULT_PLAY, flow: 'continuous', shuffle: false },
      stacks: [
        {
          ...createStack('Pictures'),
          backLabel: '🖼️',
          cards: [
            pictureCard('🏖️', '#fde68a', 'A beach', 'What can you see? What are people doing here?'),
            pictureCard('🍳', '#fecaca', 'Cooking breakfast', 'What is happening? What do you eat for breakfast?'),
            pictureCard('🚲', '#bbf7d0', 'A bicycle', 'How do you get to school or work?'),
            pictureCard('🎂', '#ddd6fe', 'A birthday cake', 'Describe your last birthday.'),
            pictureCard('🌧️', '#bae6fd', 'Rain', 'What do you like doing on a rainy day?'),
          ],
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ]
}
