<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { TEXT_SCALE, type A11yToggle, useAccessibility } from '@/composables/useAccessibility'

const { settings, isCustomised, changeText, toggle, reset } = useAccessibility()
const open = ref(false)
const trigger = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()

// Icon paths (24×24, stroke) kept inline so the menu works even if nothing else loads.
const OPTIONS: { key: A11yToggle; label: string; hint: string; icon: string }[] = [
  { key: 'highContrast', label: 'High contrast', hint: 'Black text, strong borders', icon: 'M12 3a9 9 0 1 0 0 18V3Z M12 3a9 9 0 0 1 0 18' },
  { key: 'invert', label: 'Negative contrast', hint: 'Light text on dark', icon: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z' },
  { key: 'greyscale', label: 'Greyscale', hint: 'Remove colours', icon: 'M4 5v14 M7 5v14 M10 5v14 M13 5v14 M16 5v14 M19 5v14' },
  { key: 'lightBackground', label: 'Light background', hint: 'Plain white behind text', icon: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3Z' },
  { key: 'underlineLinks', label: 'Underline links', hint: 'Make every link easy to spot', icon: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' },
  { key: 'readableFont', label: 'Readable font', hint: 'Atkinson Hyperlegible', icon: 'M4 20 10 4h2l6 16 M6.5 14h9' },
  { key: 'reduceMotion', label: 'Stop animations', hint: 'Cards flip without moving', icon: 'M6 4h4v16H6z M14 4h4v16h-4z' },
]

async function show() {
  open.value = true
  await nextTick()
  panel.value?.querySelector<HTMLElement>('button')?.focus()
}
function hide(returnFocus = true) {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) hide()
}
function onPointer(e: PointerEvent) {
  if (!open.value) return
  const target = e.target as Node
  if (!panel.value?.contains(target) && !trigger.value?.contains(target)) hide(false)
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerdown', onPointer)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('pointerdown', onPointer)
})
</script>

<template>
  <div class="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 font-sans text-ink">
    <div
      v-if="open"
      id="a11y-panel"
      ref="panel"
      role="dialog"
      aria-label="Accessibility options"
      class="absolute bottom-full left-0 mb-3 max-h-[calc(100dvh-6rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-card border border-line bg-surface shadow-float"
    >
      <header class="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 class="m-0 text-base">Accessibility</h2>
        <button type="button" class="icon-btn-sm" aria-label="Close accessibility options" @click="hide()">✕</button>
      </header>

      <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <span class="text-sm font-semibold">Text size</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="icon-btn-sm size-9 text-base"
            aria-label="Decrease text size"
            :disabled="settings.textScale <= TEXT_SCALE.min"
            @click="changeText(-TEXT_SCALE.step)"
          >
            A−
          </button>
          <output class="w-12 text-center text-sm tabular-nums" aria-live="polite">{{ Math.round(settings.textScale * 100) }}%</output>
          <button
            type="button"
            class="icon-btn-sm size-9 text-base"
            aria-label="Increase text size"
            :disabled="settings.textScale >= TEXT_SCALE.max"
            @click="changeText(TEXT_SCALE.step)"
          >
            A+
          </button>
        </div>
      </div>

      <ul class="m-0 list-none p-2">
        <li v-for="o in OPTIONS" :key="o.key">
          <button
            type="button"
            role="switch"
            :aria-checked="settings[o.key]"
            class="flex w-full cursor-pointer items-center gap-3 rounded-control border-0 bg-transparent px-2 py-2 text-left hover:bg-surface-2"
            @click="toggle(o.key)"
          >
            <svg viewBox="0 0 24 24" class="size-5 shrink-0 text-navy" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="o.icon" />
            </svg>
            <span class="flex-1">
              <span class="block text-sm font-semibold">{{ o.label }}</span>
              <span class="block text-xs text-muted">{{ o.hint }}</span>
            </span>
            <span
              class="relative h-6 w-10 shrink-0 rounded-full transition-colors"
              :class="settings[o.key] ? 'bg-navy' : 'bg-line'"
              aria-hidden="true"
            >
              <span class="absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]" :class="settings[o.key] ? 'left-[1.125rem]' : 'left-0.5'" />
            </span>
          </button>
        </li>
      </ul>

      <footer class="border-t border-line px-4 py-3">
        <button type="button" class="btn btn-sm w-full" :disabled="!isCustomised()" @click="reset">Reset all</button>
      </footer>
    </div>

    <button
      ref="trigger"
      type="button"
      class="relative grid size-12 cursor-pointer place-items-center rounded-full border-2 border-white bg-navy text-white shadow-float transition-transform hover:scale-105"
      :aria-expanded="open"
      aria-controls="a11y-panel"
      aria-label="Accessibility options"
      @click="open ? hide() : show()"
    >
      <!-- Universal accessibility figure -->
      <svg viewBox="0 0 24 24" class="size-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none" />
        <path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1 M12 9.5v4.5 M12 14l-3 6 M12 14l3 6" />
      </svg>
      <span v-if="isCustomised()" class="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white bg-magenta" aria-hidden="true" />
    </button>
  </div>
</template>
