<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CardStack from '@/components/cards/CardStack.vue'
import PlayTimer from '@/components/cards/PlayTimer.vue'
import { setPageTitle } from '@/router'
import { useDecksStore } from '@/stores/decks'
import { ensureFontLoaded } from '@/utils/fonts'
import { readableOn, themeVars } from '@/utils/theme'

const props = defineProps<{ id: string }>()
const store = useDecksStore()
const router = useRouter()

onMounted(() => store.load())
const deck = computed(() => store.byId(props.id))
watch(() => deck.value?.title, () => { const d = deck.value; if (d) setPageTitle(d.title) }, { immediate: true })
watch(() => deck.value?.theme.font, (f) => f && ensureFontLoaded(f), { immediate: true })

// Buttons sit on the teacher's chosen background, so they take its ink colour.
const btnBase = 'cursor-pointer rounded-full border px-4 py-1.5 text-sm no-underline'
const playBtn = `${btnBase} border-(--play-ink)/25 bg-(--play-ink)/6 text-inherit hover:bg-(--play-ink)/14`
const playBtnPrimary = `${btnBase} border-(--deck-accent) bg-(--deck-accent)`

const activeStacks = computed(() => deck.value?.stacks.filter((s) => s.enabled) ?? [])
type StackHandle = InstanceType<typeof CardStack>
const stackHandles = new Map<string, StackHandle>()
function setStackRef(id: string, el: unknown) {
  if (el) stackHandles.set(id, el as StackHandle)
  else stackHandles.delete(id)
}
/** Handles in on-screen order, so number keys match what the teacher sees. */
const handles = () => activeStacks.value.map((s) => stackHandles.get(s.id)).filter((h): h is StackHandle => !!h)
const timerKey = ref(0)

const style = computed(() => {
  if (!deck.value) return {}
  const t = deck.value.theme
  const n = activeStacks.value.length
  const wide = t.shape === 'landscape'
  const max = n <= 1 ? (wide ? 620 : 420) : n === 2 ? (wide ? 480 : 360) : wide ? 380 : 290
  return { ...themeVars(t), '--play-ink': readableOn(t.pageBg), '--stack-max': `${max}px` }
})

function toggleStack(id: string) {
  const stack = deck.value?.stacks.find((s) => s.id === id)
  if (!stack || !deck.value) return
  stack.enabled = !stack.enabled
  store.scheduleSave(deck.value.id)
}

const dealAll = () => handles().forEach((s) => s.next())
const prevAll = () => handles().forEach((s) => s.prev())
const resetAll = () => handles().forEach((s) => s.reset())

const stage = ref<HTMLElement>()
function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void stage.value?.requestFullscreen?.()
}

function onKey(e: KeyboardEvent) {
  const target = e.target as HTMLElement
  if (target.closest('input, textarea, select, [contenteditable], audio, video') || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === ' ' || e.key === 'ArrowRight') dealAll()
  else if (e.key === 'ArrowLeft') prevAll()
  else if (e.key === 'r' || e.key === 'R') resetAll()
  else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
  else if (/^[1-9]$/.test(e.key)) handles()[Number(e.key) - 1]?.next()
  else return
  e.preventDefault()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-if="!deck && store.loaded" class="container-site page">
    <h1>Deck not found</h1>
    <RouterLink to="/tools/prompt-cards">Back to your decks</RouterLink>
  </div>

  <div
    v-else-if="deck"
    ref="stage"
    class="flex min-h-[calc(100dvh-var(--header-total))] flex-col gap-5 bg-(--page-bg) px-safe pt-4 pb-page-end font-(family-name:--card-font) text-(--play-ink) transition-colors [&:fullscreen]:min-h-dvh [&:fullscreen]:justify-center [&:fullscreen]:pt-[max(1rem,env(safe-area-inset-top))]"
    :style="style"
  >
    <header class="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-3">
      <button type="button" :class="playBtn" @click="router.push('/tools/prompt-cards')">← Decks</button>
      <h1 class="m-0 min-w-40 flex-1 text-xl">{{ deck.title }}</h1>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="activeStacks.length > 1"
          type="button"
          :class="playBtnPrimary"
          :style="{ color: readableOn(deck.theme.accent) }"
          title="Space / →"
          @click="dealAll"
        >
          Flip all
        </button>
        <button type="button" :class="playBtn" title="R" @click="resetAll">Shuffle</button>
        <button type="button" :class="playBtn" title="F" @click="toggleFullscreen">Fullscreen</button>
        <RouterLink :class="playBtn" :to="`/tools/prompt-cards/${deck.id}/edit`">Edit</RouterLink>
      </div>
    </header>

    <div v-if="deck.stacks.length > 1" class="flex flex-wrap justify-center gap-2" role="group" aria-label="Show or hide stacks">
      <button
        v-for="s in deck.stacks"
        :key="s.id"
        type="button"
        class="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-(--chip) px-3.5 py-1.5 text-sm text-inherit"
        :class="s.enabled ? 'bg-(--chip)/20' : 'bg-transparent opacity-60'"
        :aria-pressed="s.enabled"
        :style="{ '--chip': s.color ?? deck.theme.backBg }"
        @click="toggleStack(s.id)"
      >
        <span class="size-3 rounded-full border-2 border-(--chip)" :class="{ 'bg-(--chip)': s.enabled }" />{{ s.name }}
      </button>
    </div>

    <PlayTimer v-if="deck.play.timerSeconds > 0" :seconds="deck.play.timerSeconds" :restart-key="timerKey" />

    <div class="mx-auto flex w-full max-w-[1300px] flex-wrap items-start justify-center gap-x-4 gap-y-6 *:flex-[1_1_150px] sm:gap-8 sm:*:flex-[1_1_220px]">
      <p v-if="!activeStacks.length" class="m-0 text-center text-xs opacity-65">All stacks are hidden. Switch one on above.</p>
      <CardStack
        v-for="(s, i) in activeStacks"
        :key="s.id"
        :ref="(el) => setStackRef(s.id, el)"
        :stack="s"
        :play="deck.play"
        :theme="deck.theme"
        :hotkey="activeStacks.length > 1 && i < 9 ? i + 1 : undefined"
        @reveal="timerKey++"
      />
    </div>

    <p class="m-0 text-center text-xs opacity-65 [&_kbd]:rounded [&_kbd]:border [&_kbd]:border-current [&_kbd]:px-1 [&_kbd]:font-[inherit]">
      Click a card to flip it · <kbd>Space</kbd> flip all · <kbd>←</kbd> back · <kbd>R</kbd> shuffle · <kbd>F</kbd> fullscreen
    </p>
  </div>
</template>
