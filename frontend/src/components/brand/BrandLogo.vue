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
  <span
    class="inline-flex items-center leading-none"
    :class="[layout === 'stacked' ? 'flex-col gap-[calc(var(--mark)*0.12)] text-center' : 'gap-[calc(var(--mark)*0.28)]', inverse ? 'text-white' : 'text-navy']"
    :style="{ '--mark': `${size}px` }"
  >
    <LogoMark
      :size="size"
      :class="inverse && 'box-content rounded-[calc(var(--mark)*0.22)] bg-white p-[calc(var(--mark)*0.12)]'"
    />
    <span class="flex flex-col gap-[0.35em]">
      <span
        class="font-brand font-bold tracking-brand whitespace-nowrap uppercase"
        :class="layout === 'stacked' ? 'text-[calc(var(--mark)*0.2)]' : 'text-[calc(var(--mark)*0.42)]'"
      >
        Think Aloud
      </span>
      <span
        v-if="tagline"
        class="font-brand font-normal tracking-tagline uppercase opacity-90"
        :class="layout === 'stacked' ? 'mx-auto max-w-[14em] text-[calc(var(--mark)*0.085)] leading-relaxed' : 'text-[calc(var(--mark)*0.18)]'"
      >
        Your thoughts into words
      </span>
    </span>
  </span>
</template>
