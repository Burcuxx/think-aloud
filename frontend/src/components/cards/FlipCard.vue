<script setup lang="ts">
/**
 * A two-sided card. `turns` counts half-rotations so a card can keep flipping
 * in the same direction (continuous mode); even = front visible.
 */
const props = withDefaults(defineProps<{ turns: number; axis?: 'x' | 'y'; label?: string }>(), { axis: 'y', label: 'Card' })
const emit = defineEmits<{ activate: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    e.stopPropagation()
    emit('activate')
  }
}
</script>

<template>
  <div
    class="flip-card"
    role="button"
    tabindex="0"
    :aria-label="props.label"
    @click="emit('activate')"
    @keydown="onKey"
  >
    <div
      class="flip-card__inner"
      :style="{ transform: `rotate${props.axis.toUpperCase()}(${props.turns * 180}deg)` }"
    >
      <div class="flip-card__face flip-card__face--front"><slot name="front" /></div>
      <div class="flip-card__face flip-card__face--back" :class="`axis-${props.axis}`"><slot name="back" /></div>
    </div>
  </div>
</template>

<style scoped>
.flip-card {
  perspective: 1400px;
  aspect-ratio: var(--card-ratio, 5 / 7);
  width: 100%;
  cursor: pointer;
  border-radius: var(--card-radius, 16px);
  outline-offset: 6px;
  -webkit-tap-highlight-color: transparent;
}
.flip-card:focus-visible {
  outline: 3px solid var(--deck-accent, #1a9de1);
}
.flip-card__inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--flip-ms, 600ms) cubic-bezier(0.4, 0.2, 0.2, 1);
}
.flip-card__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: var(--card-radius, 16px);
  overflow: hidden;
  box-shadow: 0 10px 30px -12px rgb(15 23 42 / 0.35), 0 2px 6px rgb(15 23 42 / 0.12);
}
.flip-card__face--back.axis-y {
  transform: rotateY(180deg);
}
.flip-card__face--back.axis-x {
  transform: rotateX(180deg);
}
@media (prefers-reduced-motion: reduce) {
  .flip-card__inner {
    transition-duration: 1ms;
  }
}
</style>
