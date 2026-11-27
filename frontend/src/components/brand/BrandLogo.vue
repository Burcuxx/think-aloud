<script setup lang="ts">
import LogoMark from './LogoMark.vue'

/**
 * Full logo lock-ups.
 * - horizontal: mark + wordmark side by side (header)
 * - stacked:    mark above wordmark and tagline (hero, footer, print)
 */
withDefaults(defineProps<{ layout?: 'horizontal' | 'stacked'; tagline?: boolean; size?: number; inverse?: boolean }>(), {
  layout: 'horizontal',
  tagline: false,
  size: 40,
  inverse: false,
})
</script>

<template>
  <span class="brand" :class="[`brand--${layout}`, { 'brand--inverse': inverse }]" :style="{ '--mark': `${size}px` }">
    <LogoMark :size="size" />
    <span class="brand__text">
      <span class="brand__name">Think Aloud</span>
      <span v-if="tagline" class="brand__tagline">Your thoughts into words</span>
    </span>
  </span>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--mark) * 0.28);
  color: var(--brand-navy, #2b3189);
  line-height: 1;
}
.brand--stacked {
  flex-direction: column;
  text-align: center;
  gap: calc(var(--mark) * 0.12);
}
.brand--inverse {
  color: #fff;
}
/* The mark's navy centre vanishes on dark backgrounds, so give it a white tile. */
.brand--inverse .logo-mark {
  box-sizing: content-box;
  background: #fff;
  border-radius: calc(var(--mark) * 0.22);
  padding: calc(var(--mark) * 0.12);
}
.brand__text {
  display: flex;
  flex-direction: column;
  gap: 0.35em;
}
.brand__name {
  font-family: var(--font-brand);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: calc(var(--mark) * 0.42);
  white-space: nowrap;
}
.brand--stacked .brand__name {
  font-size: calc(var(--mark) * 0.2);
}
.brand__tagline {
  font-family: var(--font-brand);
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  font-size: calc(var(--mark) * 0.18);
  opacity: 0.9;
}
.brand--stacked .brand__tagline {
  font-size: calc(var(--mark) * 0.085);
  max-width: 14em;
  margin-inline: auto;
  line-height: 1.6;
}
</style>
