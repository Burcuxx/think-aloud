<script setup lang="ts">
import type { BackPattern } from '@/types/deck'

defineProps<{ label: string; name?: string; color?: string; pattern: BackPattern; remaining?: number }>()
</script>

<template>
  <div
    class="@container relative grid h-full place-items-center bg-(--back-bg) p-[8%] font-(family-name:--card-font) text-(--back-text)"
    :class="`pattern-${pattern}`"
    :style="color ? { '--back-bg': color } : undefined"
  >
    <div
      class="flex size-full flex-col items-center justify-center gap-2 rounded-[calc(var(--card-radius)*0.7)] border-2 border-(--back-text)/55 text-center"
    >
      <span class="text-[clamp(0.7rem,16cqw,4rem)] leading-tight font-bold break-words">{{ label || '?' }}</span>
      <!-- Explicit spaces: Vue drops the line breaks, and assistive tech would read "WHOWho?" -->
      {{ ' ' }}<span v-if="name" class="text-sm tracking-widest uppercase opacity-85">{{ name }}</span>
    </div>
    {{ ' ' }}<span v-if="remaining !== undefined" class="absolute right-[6%] bottom-[4%] text-xs opacity-80">{{ remaining }} left</span>
  </div>
</template>

<style scoped>
/* Card-back patterns, drawn in the back text colour so they suit any theme. */
.pattern-dots,
.pattern-stripes,
.pattern-grid,
.pattern-waves {
  --ink: color-mix(in srgb, var(--back-text) 20%, transparent);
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
</style>
