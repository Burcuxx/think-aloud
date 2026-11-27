<script setup lang="ts">
import { computed, watch } from 'vue'
import { useStackPlayer } from '@/composables/useStackPlayer'
import type { DeckTheme, PlaySettings, Stack } from '@/types/deck'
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

const label = computed(() => {
  if (player.finished.value) return `${props.stack.name}: end of stack. Activate to restart.`
  if (player.showingPrompt.value) return `${props.stack.name}: card ${player.position.value} of ${player.total.value}. Activate for the next card.`
  return `${props.stack.name}: face-down card. Activate to flip.`
})
</script>

<template>
  <section class="stack" :style="stack.color ? { '--back-bg': stack.color } : undefined">
    <header class="stack__head">
      <span class="stack__name">
        <kbd v-if="hotkey" class="stack__key" title="Keyboard shortcut">{{ hotkey }}</kbd>
        {{ stack.name }}
      </span>
      <span v-if="play.showProgress && player.total.value" class="stack__progress">
        {{ player.position.value }} / {{ player.total.value }}
      </span>
    </header>

    <p v-if="!player.total.value" class="stack__empty">This stack has no cards yet.</p>

    <div v-else class="stack__pile">
      <div v-for="n in pileDepth" :key="n" class="stack__layer" :class="`stack__layer--${n}`" />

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

    <div class="stack__controls">
      <button type="button" class="icon-btn" aria-label="Previous card" title="Previous" @click="player.prev()">◀</button>
      <button type="button" class="icon-btn" aria-label="Shuffle and restart" title="Restart" @click="player.reset()">↻</button>
      <button type="button" class="icon-btn" aria-label="Next card" title="Next" @click="next">▶</button>
    </div>
  </section>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
  max-width: var(--stack-max, 340px);
  margin-inline: auto;
}
.stack__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--play-ink, inherit);
  font-weight: 600;
  font-size: 0.95rem;
}
.stack__name {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.stack__key {
  font: inherit;
  font-size: 0.75rem;
  min-width: 1.4rem;
  text-align: center;
  padding: 0 0.3rem;
  border-radius: 6px;
  border: 1px solid currentColor;
  opacity: 0.7;
}
.stack__progress {
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}
.stack__empty {
  aspect-ratio: var(--card-ratio);
  display: grid;
  place-items: center;
  border: 2px dashed currentColor;
  border-radius: var(--card-radius);
  opacity: 0.6;
  margin: 0;
  padding: 1rem;
  text-align: center;
}
.stack__pile {
  display: grid;
  position: relative;
}
.stack__pile > * {
  grid-area: 1 / 1;
}
.stack__layer {
  aspect-ratio: var(--card-ratio);
  border-radius: var(--card-radius);
  background: var(--back-bg);
  filter: brightness(0.85);
  box-shadow: 0 4px 10px -6px rgb(0 0 0 / 0.4);
}
.stack__layer--1 {
  transform: translate(6px, 6px);
}
.stack__layer--2 {
  transform: translate(12px, 12px);
  filter: brightness(0.7);
}
.stack__controls {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}
.icon-btn {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--play-ink, #1f2a44) 25%, transparent);
  background: color-mix(in srgb, var(--play-ink, #1f2a44) 6%, transparent);
  color: var(--play-ink, inherit);
  font-size: 0.95rem;
  cursor: pointer;
}
.icon-btn:hover {
  background: color-mix(in srgb, var(--play-ink, #1f2a44) 14%, transparent);
}

/* Dealing animation: the old card slides off, the next one rises from the pile. */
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
