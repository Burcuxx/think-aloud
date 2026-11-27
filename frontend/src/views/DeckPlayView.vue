<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CardStack from '@/components/cards/CardStack.vue'
import PlayTimer from '@/components/cards/PlayTimer.vue'
import { useDecksStore } from '@/stores/decks'
import { ensureFontLoaded } from '@/utils/fonts'
import { readableOn, themeVars } from '@/utils/theme'

const props = defineProps<{ id: string }>()
const store = useDecksStore()
const router = useRouter()

onMounted(() => store.load())
const deck = computed(() => store.byId(props.id))
watch(() => deck.value?.theme.font, (f) => f && ensureFontLoaded(f), { immediate: true })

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
  <div v-if="!deck && store.loaded" class="container page">
    <h1>Deck not found</h1>
    <RouterLink to="/tools/prompt-cards">Back to your decks</RouterLink>
  </div>

  <div v-else-if="deck" ref="stage" class="play" :style="style">
    <header class="play__bar">
      <button type="button" class="play__btn" @click="router.push('/tools/prompt-cards')">← Decks</button>
      <h1 class="play__title">{{ deck.title }}</h1>
      <div class="play__actions">
        <button v-if="activeStacks.length > 1" type="button" class="play__btn play__btn--primary" title="Space / →" @click="dealAll">Flip all</button>
        <button type="button" class="play__btn" title="R" @click="resetAll">Shuffle</button>
        <button type="button" class="play__btn" title="F" @click="toggleFullscreen">Fullscreen</button>
        <RouterLink class="play__btn" :to="`/tools/prompt-cards/${deck.id}/edit`">Edit</RouterLink>
      </div>
    </header>

    <div v-if="deck.stacks.length > 1" class="play__toggles" role="group" aria-label="Show or hide stacks">
      <button
        v-for="s in deck.stacks"
        :key="s.id"
        type="button"
        class="toggle"
        :class="{ on: s.enabled }"
        :aria-pressed="s.enabled"
        :style="{ '--chip': s.color ?? deck.theme.backBg }"
        @click="toggleStack(s.id)"
      >
        <span class="toggle__dot" />{{ s.name }}
      </button>
    </div>

    <PlayTimer v-if="deck.play.timerSeconds > 0" :seconds="deck.play.timerSeconds" :restart-key="timerKey" />

    <main class="play__stacks">
      <p v-if="!activeStacks.length" class="play__hint">All stacks are hidden. Switch one on above.</p>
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
    </main>

    <p class="play__hint">
      Click a card to flip it · <kbd>Space</kbd> flip all · <kbd>←</kbd> back · <kbd>R</kbd> shuffle · <kbd>F</kbd> fullscreen
    </p>
  </div>
</template>

<style scoped>
.play {
  min-height: calc(100vh - var(--header-h));
  background: var(--page-bg);
  color: var(--play-ink);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1rem 16px 2rem;
  font-family: var(--card-font);
  transition: background-color 0.3s;
}
.play:fullscreen {
  min-height: 100vh;
  justify-content: center;
}
.play__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  max-width: 1200px;
  width: 100%;
  margin-inline: auto;
}
.play__title {
  flex: 1;
  margin: 0;
  font-size: 1.25rem;
  min-width: 10rem;
}
.play__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.play__btn {
  border: 1px solid color-mix(in srgb, var(--play-ink) 25%, transparent);
  background: color-mix(in srgb, var(--play-ink) 6%, transparent);
  color: inherit;
  border-radius: 999px;
  padding: 0.45rem 0.95rem;
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
  text-decoration: none;
}
.play__btn:hover {
  background: color-mix(in srgb, var(--play-ink) 14%, transparent);
}
.play__btn--primary {
  background: var(--deck-accent);
  border-color: var(--deck-accent);
  color: v-bind("deck ? readableOn(deck.theme.accent) : '#fff'");
}
.play__toggles {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border-radius: 999px;
  padding: 0.35rem 0.85rem;
  border: 2px solid var(--chip);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
  opacity: 0.6;
}
.toggle.on {
  opacity: 1;
  background: color-mix(in srgb, var(--chip) 20%, transparent);
}
.toggle__dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  border: 2px solid var(--chip);
}
.toggle.on .toggle__dot {
  background: var(--chip);
}
.play__stacks {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;
  gap: 2rem;
  max-width: 1300px;
  width: 100%;
  margin-inline: auto;
}
.play__stacks > * {
  flex: 1 1 220px;
}
.play__hint {
  text-align: center;
  font-size: 0.8rem;
  opacity: 0.65;
  margin: 0;
}
kbd {
  font: inherit;
  border: 1px solid currentColor;
  border-radius: 4px;
  padding: 0 0.3rem;
}
</style>
