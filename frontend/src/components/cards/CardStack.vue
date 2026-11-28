<script setup lang="ts">
import { computed, watch } from 'vue'
import { useStackPlayer } from '@/composables/useStackPlayer'
import type { DeckTheme, PlaySettings, PromptCard, Stack } from '@/types/deck'
import CardFaceView from './CardFaceView.vue'
import FlipCard from './FlipCard.vue'

const props = defineProps<{ stack: Stack; play: PlaySettings; theme: DeckTheme; hotkey?: number }>()
const emit = defineEmits<{ reveal: [] }>()

const player = useStackPlayer(
  () => props.stack.cards,
  () => props.play,
)

// Restart when the teacher changes the cards or how a round is drawn.
watch(
  () => [props.stack.cards, props.play.flow, props.play.shuffle, props.play.drawCount] as const,
  () => player.reset(),
  { deep: true },
)

const continuous = computed(() => props.play.flow === 'continuous')
const remaining = computed(() => Math.max(0, player.total.value - Math.max(player.index.value, 0) - (player.showingPrompt.value ? 1 : 0)))
const pileDepth = computed(() => Math.min(2, Math.max(0, player.total.value - Math.max(player.index.value, 0) - 1)))

function activate() {
  if (player.finished.value) {
    player.reset()
    return
  }
  if (player.next()) emit('reveal')
}

function next() {
  if (player.finished.value) return
  if (player.next()) emit('reveal')
}

defineExpose({ next, prev: player.prev, reset: player.reset })

const roundBtn =
  'size-10 cursor-pointer rounded-full border border-(--play-ink,var(--color-ink))/25 bg-(--play-ink,var(--color-ink))/6 text-[0.95rem] text-(--play-ink,inherit) hover:bg-(--play-ink,var(--color-ink))/14'

function visibleFace() {
  return player.turns.value % 2 === 0 ? player.faces.front : player.faces.back
}

/** What the visible face says, so the accessible name matches what sighted users read (WCAG 2.5.3). */
function cardText(card: PromptCard | null, withNote = false): string {
  if (!card) return ''
  const parts = card.blocks.map((b) => (b.type === 'text' ? b.text : b.type === 'image' ? b.alt : b.type === 'audio' ? b.label : ''))
  if (withNote && card.note) parts.push(card.note)
  return parts.filter(Boolean).join('. ')
}

const label = computed(() => {
  if (player.finished.value) return `End of stack. Click to shuffle & restart. ${props.stack.name}.`
  if (player.showingPrompt.value)
    return `${cardText(continuous.value ? (visibleFace() as PromptCard) : player.current.value, props.play.showNotes) || 'Card'}. ${props.stack.name}: card ${player.position.value} of ${player.total.value}. Activate for the next card.`
  // Same order as the card back shows it: label, stack name, cards left.
  return `${props.stack.backLabel || '?'} ${props.stack.name} ${remaining.value} left. Face-down card, activate to flip.`
})

// Read out each new prompt for screen-reader users, who can't see the flip.
const announcement = computed(() =>
  player.showingPrompt.value ? `${props.stack.name}: ${cardText(continuous.value ? (visibleFace() as PromptCard) : player.current.value)}` : '',
)
</script>

<template>
  <section class="mx-auto flex w-full max-w-(--stack-max,340px) flex-col gap-3" :style="stack.color ? { '--back-bg': stack.color } : undefined">
    <header class="flex items-center justify-between text-[0.95rem] font-semibold text-(--play-ink,inherit)">
      <span class="inline-flex items-center gap-1.5">
        <kbd v-if="hotkey" class="min-w-[1.4rem] rounded-md border border-current px-1 text-center font-[inherit] text-xs opacity-70" title="Keyboard shortcut">
          {{ hotkey }}
        </kbd>
        {{ stack.name }}
      </span>
      <span v-if="play.showProgress && player.total.value" class="tabular-nums opacity-75">
        {{ player.position.value }} / {{ player.total.value }}
      </span>
    </header>

    <p
      v-if="!player.total.value"
      class="m-0 grid aspect-(--card-ratio) place-items-center rounded-(--card-radius) border-2 border-dashed border-current p-4 text-center opacity-60"
    >
      This stack has no cards yet.
    </p>

    <div v-else class="relative grid *:[grid-area:1/1]">
      <div
        v-for="n in pileDepth"
        :key="n"
        class="aspect-(--card-ratio) rounded-(--card-radius) bg-(--back-bg) shadow-[0_4px_10px_-6px_rgb(0_0_0/0.4)]"
        :class="n === 1 ? 'translate-[6px] brightness-85' : 'translate-[12px] brightness-70'"
      />

      <!-- Continuous: a single card that keeps flipping to the next prompt. -->
      <FlipCard v-if="continuous" :turns="player.turns.value" :axis="theme.flipAxis" :label="label" @activate="activate">
        <template #front>
          <CardFaceView :face="player.faces.front" :stack="stack" :pattern="theme.backPattern" :show-note="play.showNotes" :remaining="remaining" />
        </template>
        <template #back>
          <CardFaceView :face="player.faces.back" :stack="stack" :pattern="theme.backPattern" :show-note="play.showNotes" :remaining="remaining" />
        </template>
      </FlipCard>

      <!-- Reveal: face-down pile; flip to read, click again to deal the next card. -->
      <TransitionGroup v-else name="deal">
        <FlipCard
          v-if="!player.finished.value"
          :key="player.index.value"
          :turns="player.revealed.value ? 1 : 0"
          :axis="theme.flipAxis"
          :label="label"
          @activate="activate"
        >
          <template #front>
            <CardFaceView :face="null" :stack="stack" :pattern="theme.backPattern" :remaining="remaining" />
          </template>
          <template #back>
            <CardFaceView :face="player.current.value" :stack="stack" :pattern="theme.backPattern" :show-note="play.showNotes" />
          </template>
        </FlipCard>
        <FlipCard v-else key="end" :turns="0" :label="label" @activate="activate">
          <template #front><CardFaceView face="end" :stack="stack" :pattern="theme.backPattern" /></template>
        </FlipCard>
      </TransitionGroup>
    </div>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>

    <div class="flex justify-center gap-2">
      <button type="button" :class="roundBtn" aria-label="Previous card" title="Previous" @click="player.prev()">◀</button>
      <button type="button" :class="roundBtn" aria-label="Shuffle and restart" title="Restart" @click="player.reset()">↻</button>
      <button type="button" :class="roundBtn" aria-label="Next card" title="Next" @click="next">▶</button>
    </div>
  </section>
</template>

<style scoped>
/* Dealing animation for Vue's <TransitionGroup>: the old card slides off, the next one rises from the pile. */
.deal-leave-active {
  transition: transform 450ms ease-in, opacity 450ms ease-in;
  z-index: 2;
}
.deal-leave-to {
  transform: translateX(-115%) rotate(-12deg);
  opacity: 0;
}
.deal-enter-active {
  transition: transform 350ms ease-out, opacity 350ms ease-out;
}
.deal-enter-from {
  transform: translate(8px, 8px) scale(0.97);
  opacity: 0.6;
}
@media (prefers-reduced-motion: reduce) {
  .deal-leave-active,
  .deal-enter-active {
    transition-duration: 1ms;
  }
}
</style>
