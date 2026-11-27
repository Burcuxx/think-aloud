<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** Countdown that restarts whenever `restartKey` changes (i.e. a new prompt is shown). */
const props = defineProps<{ seconds: number; restartKey: number }>()

const left = ref(0)
const paused = ref(false)
let handle: ReturnType<typeof setInterval> | undefined

function start() {
  clearInterval(handle)
  left.value = props.seconds
  paused.value = false
  handle = setInterval(() => {
    if (paused.value) return
    left.value = Math.max(0, left.value - 0.1)
    if (left.value === 0) clearInterval(handle)
  }, 100)
}

watch(() => props.restartKey, (key) => key > 0 && start())
onBeforeUnmount(() => clearInterval(handle))

const fraction = computed(() => (props.seconds ? left.value / props.seconds : 0))
const done = computed(() => props.restartKey > 0 && left.value === 0)
</script>

<template>
  <div class="mx-auto flex w-full max-w-[520px] items-center gap-3 text-sm text-(--play-ink) tabular-nums" role="timer" :aria-label="`${Math.ceil(left)} seconds left`">
    <div class="h-2 flex-1 overflow-hidden rounded-full bg-(--play-ink)/15">
      <div class="h-full origin-left bg-(--deck-accent) transition-transform duration-100 ease-linear" :style="{ transform: `scaleX(${fraction})` }" />
    </div>
    <span class="min-w-22 text-right" :class="{ 'animate-[pulse-scale_0.8s_ease-in-out_3] font-bold text-(--deck-accent)': done }">
      {{ done ? "Time's up!" : restartKey ? `${Math.ceil(left)}s` : `${seconds}s timer` }}
    </span>
    <button
      v-if="restartKey && !done"
      type="button"
      class="cursor-pointer rounded-full border border-(--play-ink)/30 bg-transparent px-3 py-0.5 text-inherit"
      @click="paused = !paused"
    >
      {{ paused ? 'Resume' : 'Pause' }}
    </button>
  </div>
</template>

<style scoped>
@keyframes pulse-scale {
  50% {
    transform: scale(1.15);
  }
}
</style>
