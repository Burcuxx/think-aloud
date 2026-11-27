<script setup lang="ts">
import type { BackPattern } from '@/types/deck'

defineProps<{ label: string; name?: string; color?: string; pattern: BackPattern; remaining?: number }>()
</script>

<template>
  <div class="card-back" :class="`pattern-${pattern}`" :style="color ? { '--back-bg': color } : undefined">
    <div class="card-back__frame">
      <span class="card-back__label">{{ label || '?' }}</span>
      <span v-if="name" class="card-back__name">{{ name }}</span>
    </div>
    <span v-if="remaining !== undefined" class="card-back__count">{{ remaining }} left</span>
  </div>
</template>

<style scoped>
.card-back {
  container-type: inline-size;
  --ink: color-mix(in srgb, var(--back-text) 20%, transparent);
  position: relative;
  height: 100%;
  display: grid;
  place-items: center;
  background-color: var(--back-bg);
  color: var(--back-text);
  font-family: var(--card-font);
  padding: 8%;
}
.pattern-dots {
  background-image: radial-gradient(var(--ink) 2px, transparent 2.6px);
  background-size: 18px 18px;
}
.pattern-stripes {
  background-image: repeating-linear-gradient(45deg, var(--ink) 0 10px, transparent 10px 22px);
}
.pattern-grid {
  background-image: linear-gradient(var(--ink) 1px, transparent 1px), linear-gradient(90deg, var(--ink) 1px, transparent 1px);
  background-size: 22px 22px;
}
.pattern-waves {
  background-image: radial-gradient(circle at 50% 100%, transparent 8px, var(--ink) 9px, var(--ink) 11px, transparent 12px);
  background-size: 26px 13px;
}
.card-back__frame {
  width: 100%;
  height: 100%;
  border: 2px solid color-mix(in srgb, var(--back-text) 55%, transparent);
  border-radius: calc(var(--card-radius) * 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-align: center;
}
.card-back__label {
  font-size: clamp(1.5rem, 14cqw, 4rem);
  font-weight: 700;
  line-height: 1.1;
  word-break: break-word;
}
.card-back__name {
  font-size: 0.85rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.85;
}
.card-back__count {
  position: absolute;
  bottom: 4%;
  right: 6%;
  font-size: 0.75rem;
  opacity: 0.8;
}
</style>
