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
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <!-- Invisible layer behind the open panel: a tap anywhere outside closes it, without also pressing what is underneath. -->
  <div v-if="open" class="fixed inset-0 z-40" aria-hidden="true" @click="hide(false)" />

  <div class="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 font-sans text-ink">
    <Transition
      enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
      leave-active-class="transition duration-300 ease-in motion-reduce:transition-none"
      enter-from-class="translate-y-2 scale-95 opacity-0"
      leave-to-class="translate-y-2 scale-95 opacity-0"
    >
      <!-- Header and Reset stay put; only the options scroll when text is enlarged. -->
      <div
        v-if="open"
        id="a11y-panel"
        ref="panel"
        role="dialog"
        aria-label="Accessibility options"
        class="absolute bottom-full left-0 mb-3 flex max-h-[calc(100dvh-6rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-[min(20rem,calc(100vw-2rem))] origin-bottom-left flex-col overflow-hidden rounded-card border border-line bg-surface shadow-float"
      >
        <div class="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
          <h2 class="m-0 text-base">Accessibility</h2>
          <button type="button" class="icon-btn-sm" aria-label="Close accessibility options" @click="hide()">✕</button>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <span class="text-sm font-semibold">Text size</span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="icon-btn-sm size-9 text-base"
                :disabled="settings.textScale <= TEXT_SCALE.min"
                @click="changeText(-TEXT_SCALE.step)"
              >
                <span aria-hidden="true">A−</span><span class="sr-only">Decrease text size</span>
              </button>
              <output class="w-12 text-center text-sm tabular-nums" aria-live="polite">{{ Math.round(settings.textScale * 100) }}%</output>
              <button
                type="button"
                class="icon-btn-sm size-9 text-base"
                :disabled="settings.textScale >= TEXT_SCALE.max"
                @click="changeText(TEXT_SCALE.step)"
              >
                <span aria-hidden="true">A+</span><span class="sr-only">Increase text size</span>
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
                  :class="settings[o.key] ? 'bg-navy' : 'border border-field bg-surface-2'"
                  aria-hidden="true"
                >
                  <span
                    class="absolute top-1/2 size-5 -translate-y-1/2 rounded-full bg-white shadow transition-[left]"
                    :class="settings[o.key] ? 'left-[1.125rem]' : 'left-0.5'"
                  />
                </span>
              </button>
            </li>
          </ul>
        </div>

        <div class="shrink-0 border-t border-line bg-surface px-4 py-3">
          <button type="button" class="btn btn-sm w-full" :disabled="!isCustomised()" @click="reset">Reset all</button>
        </div>
      </div>
    </Transition>

    <!-- Magenta stands out on every background the site uses (navy footer, navy cards, light pages). -->
    <button
      ref="trigger"
      type="button"
      class="relative grid size-12 cursor-pointer place-items-center rounded-full border-2 border-white bg-magenta text-white shadow-float ring-1 ring-black/10 transition-transform duration-300 hover:scale-105"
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
      <span v-if="isCustomised()" class="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white bg-sky" aria-hidden="true" />
    </button>
  </div>
</template>
