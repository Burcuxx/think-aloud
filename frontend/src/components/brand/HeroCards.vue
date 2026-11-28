<script setup lang="ts">
import { reactive } from 'vue'
import CardBack from '@/components/cards/CardBack.vue'
import FlipCard from '@/components/cards/FlipCard.vue'
import { DEFAULT_THEME } from '@/utils/deck'
import { themeVars } from '@/utils/theme'

// A small live demo of the prompt-card tool: tap a card to flip it, tap again for a new prompt.
const STACKS = [
  { label: 'WHO', color: '#9d50a0', prompts: ['a nervous chef', 'a retired astronaut', 'your best friend', 'a talking parrot'] },
  { label: 'WHERE', color: '#1a9de1', prompts: ['at a wedding', 'on a night bus', 'in a tiny bookshop', 'at the airport'] },
  { label: 'WHAT', color: '#2b3189', prompts: ['lost something', 'met a stranger', 'heard a noise', 'found a secret door'] },
]

const cards = reactive(STACKS.map(() => ({ turns: 0, next: 0, text: '' })))

function flip(i: number) {
  const card = cards[i]!
  if (card.turns % 2 === 0) {
    const prompts = STACKS[i]!.prompts
    card.text = prompts[card.next % prompts.length]!
    card.next++
  }
  card.turns++
}

const vars = themeVars({ ...DEFAULT_THEME, radius: 16, flipMs: 550 })
</script>

<template>
  <div class="mx-auto w-full max-w-md" :style="vars">
    <div class="grid grid-cols-3 gap-3 sm:gap-4">
      <div v-for="(s, i) in STACKS" :key="s.label" :class="['transition-transform', i === 0 ? 'md:-rotate-6' : i === 2 ? 'md:rotate-6 md:translate-y-2' : 'md:-translate-y-2']">
        <FlipCard :turns="cards[i]!.turns" :label="cards[i]!.turns % 2 ? `${cards[i]!.text}. ${s.label} card, tap to turn over.` : `${s.label} card, tap to flip.`" @activate="flip(i)">
          <template #front>
            <CardBack :label="s.label" :color="s.color" pattern="dots" />
          </template>
          <template #back>
            <div
              class="@container grid h-full place-items-center border-3 border-(--back-bg) bg-white p-2 text-center font-bold text-navy"
              :style="{ '--back-bg': s.color }"
            >
              <span class="text-[clamp(0.75rem,13cqw,1.25rem)] leading-tight">{{ cards[i]!.text }}</span>
            </div>
          </template>
        </FlipCard>
      </div>
    </div>
    <p class="mt-4 mb-0 text-center text-sm text-muted">Tap the cards to build a story.</p>
    <p class="sr-only" aria-live="polite">{{ cards.filter((c) => c.turns % 2).map((c) => c.text).join(', ') }}</p>
  </div>
</template>
