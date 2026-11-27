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
  <div class="timer" :class="{ done }" role="timer" :aria-label="`${Math.ceil(left)} seconds left`">
    <div class="timer__track"><div class="timer__bar" :style="{ transform: `scaleX(${fraction})` }" /></div>
    <span class="timer__label">{{ done ? "Time's up!" : restartKey ? `${Math.ceil(left)}s` : `${seconds}s timer` }}</span>
    <button v-if="restartKey && !done" type="button" class="timer__btn" @click="paused = !paused">{{ paused ? 'Resume' : 'Pause' }}</button>
  </div>
</template>

<style scoped>
.timer {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: min(100%, 520px);
  margin-inline: auto;
  color: var(--play-ink);
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}
.timer__track {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--play-ink) 15%, transparent);
  overflow: hidden;
}
.timer__bar {
  height: 100%;
  background: var(--deck-accent);
  transform-origin: left;
  transition: transform 100ms linear;
}
.timer__label {
  min-width: 5.5rem;
  text-align: right;
}
.done .timer__label {
  font-weight: 700;
  color: var(--deck-accent);
  animation: pulse 0.8s ease-in-out 3;
}
.timer__btn {
  border: 1px solid color-mix(in srgb, var(--play-ink) 30%, transparent);
  background: transparent;
  color: inherit;
  border-radius: 999px;
  padding: 0.15rem 0.7rem;
  cursor: pointer;
  font: inherit;
}
@keyframes pulse {
  50% {
    transform: scale(1.15);
  }
}
</style>
