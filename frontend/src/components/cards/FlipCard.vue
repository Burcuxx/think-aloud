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
    class="aspect-(--card-ratio,5/7) w-full cursor-pointer rounded-(--card-radius,16px) outline-offset-6 perspective-[1400px] focus-visible:outline-3 focus-visible:outline-(--deck-accent,var(--color-sky))"
    role="button"
    tabindex="0"
    :aria-label="props.label"
    @click="emit('activate')"
    @keydown="onKey"
  >
    <div
      class="relative size-full transition-transform duration-(--flip-ms,600ms) ease-[cubic-bezier(0.4,0.2,0.2,1)] transform-3d motion-reduce:duration-1"
      :style="{ transform: `rotate${props.axis.toUpperCase()}(${props.turns * 180}deg)` }"
    >
      <div class="absolute inset-0 overflow-hidden rounded-(--card-radius,16px) shadow-[0_10px_30px_-12px_rgb(15_23_42/0.35),0_2px_6px_rgb(15_23_42/0.12)] backface-hidden"><slot name="front" /></div>
      <div class="absolute inset-0 overflow-hidden rounded-(--card-radius,16px) shadow-[0_10px_30px_-12px_rgb(15_23_42/0.35),0_2px_6px_rgb(15_23_42/0.12)] backface-hidden" :class="props.axis === 'x' ? 'rotate-x-180' : 'rotate-y-180'"><slot name="back" /></div>
    </div>
  </div>
</template>
