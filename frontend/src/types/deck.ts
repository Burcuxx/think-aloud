/**
 * Prompt-card data model.
 *
 * A Deck holds one or more Stacks; a Stack holds Cards; a Card is made of
 * content Blocks (text, image, audio, video). Blocks keep the model open for
 * new input types without changing the database schema: on the backend a
 * card's `blocks` array is stored as JSON (e.g. PostgreSQL JSONB or a CMS
 * "dynamic zone").
 */

export interface TextBlock {
  id: string
  type: 'text'
  text: string
}

export interface ImageBlock {
  id: string
  type: 'image'
  /** URL or data: URL (local mode). With a backend this becomes a media-library URL. */
  src: string
  alt: string
}

export interface AudioBlock {
  id: string
  type: 'audio'
  src: string
  label: string
}

export interface VideoBlock {
  id: string
  type: 'video'
  /** YouTube / Vimeo link or a direct video file URL. */
  src: string
}

export type CardBlock = TextBlock | ImageBlock | AudioBlock | VideoBlock
export type BlockType = CardBlock['type']

export interface PromptCard {
  id: string
  blocks: CardBlock[]
  /** Optional per-card face colour that overrides stack/deck colours. */
  color?: string
  /** Private note for the teacher (shown in the editor and, optionally, under the card). */
  note?: string
}

export interface Stack {
  id: string
  name: string
  /** Toggled-off stacks are hidden when presenting. */
  enabled: boolean
  /** Optional colour for this stack's card back. */
  color?: string
  /** Text or emoji printed on the back of the cards. */
  backLabel: string
  cards: PromptCard[]
}

export type FontKey =
  | 'lexend'
  | 'atkinson'
  | 'nunito'
  | 'fredoka'
  | 'patrick'
  | 'merriweather'
  | 'opendyslexic'
  | 'system'

export type BackPattern = 'none' | 'dots' | 'stripes' | 'grid' | 'waves'
export type CardShape = 'portrait' | 'square' | 'landscape'

export interface DeckTheme {
  font: FontKey
  /** Prompt text size in rem. */
  fontSize: number
  fontWeight: 400 | 600 | 700
  textAlign: 'left' | 'center'
  faceBg: string
  faceText: string
  backBg: string
  backText: string
  backPattern: BackPattern
  pageBg: string
  accent: string
  /** Corner radius in px. */
  radius: number
  shape: CardShape
  flipAxis: 'y' | 'x'
  /** Flip animation length in ms. */
  flipMs: number
}

export type PlayFlow =
  /** Cards start face-down: click reveals, next click deals the next card. */
  | 'reveal'
  /** Every click flips the card straight to the next prompt. */
  | 'continuous'

export interface PlaySettings {
  flow: PlayFlow
  shuffle: boolean
  /** How many cards to draw from each stack per round (0 = all). */
  drawCount: number
  /** Countdown per revealed prompt in seconds (0 = off). */
  timerSeconds: number
  showNotes: boolean
  showProgress: boolean
}

export interface Deck {
  id: string
  title: string
  description: string
  level: string
  tags: string[]
  theme: DeckTheme
  play: PlaySettings
  stacks: Stack[]
  createdAt: string
  updatedAt: string
}
