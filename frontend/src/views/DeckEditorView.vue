<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CardEditor from '@/components/cards/CardEditor.vue'
import CardStack from '@/components/cards/CardStack.vue'
import ThemeEditor from '@/components/cards/ThemeEditor.vue'
import { useDecksStore } from '@/stores/decks'
import type { Deck, PlaySettings } from '@/types/deck'
import { cardsFromLines, createCard, createStack, isCardEmpty, resizeCards } from '@/utils/deck'
import { ensureFontLoaded } from '@/utils/fonts'
import { uid } from '@/utils/id'
import { readableOn, themeVars } from '@/utils/theme'

const props = defineProps<{ id: string }>()
const store = useDecksStore()
const router = useRouter()

onMounted(() => store.load())
const deck = computed<Deck | undefined>(() => store.byId(props.id))

// Autosave: any content change schedules a debounced save. (updatedAt is left
// out on purpose: scheduleSave sets it, and watching it would loop.)
watch(
  () => {
    const d = deck.value
    return d && { id: d.id, content: [d.title, d.description, d.level, d.tags, d.theme, d.play, d.stacks] }
  },
  (now, before) => now && before && now.id === before.id && store.scheduleSave(now.id),
  { deep: true },
)
watch(() => deck.value?.theme.font, (f) => f && ensureFontLoaded(f), { immediate: true })

type Tab = 'cards' | 'design' | 'play' | 'details'
const tab = ref<Tab>('cards')
const TABS: { key: Tab; label: string }[] = [
  { key: 'cards', label: 'Cards' },
  { key: 'design', label: 'Design' },
  { key: 'play', label: 'Play settings' },
  { key: 'details', label: 'Details' },
]

// ----- Stacks -----
const stackId = ref<string | null>(null)
const stack = computed(() => deck.value?.stacks.find((s) => s.id === stackId.value) ?? deck.value?.stacks[0])
watch(stack, (s) => s && (stackId.value = s.id), { immediate: true })

function addStack() {
  if (!deck.value) return
  const s = createStack(`Stack ${deck.value.stacks.length + 1}`, [createCard(), createCard(), createCard()])
  deck.value.stacks.push(s)
  stackId.value = s.id
}
function removeStack() {
  const target = stack.value
  if (!deck.value || !target || deck.value.stacks.length < 2) return
  if (!confirm(`Delete the stack “${target.name}” and its ${target.cards.length} cards?`)) return
  deck.value.stacks = deck.value.stacks.filter((s) => s.id !== target.id)
  stackId.value = deck.value.stacks[0]!.id
}

// ----- Cards -----
const countInput = ref(0)
watch(() => stack.value?.cards.length, (n) => (countInput.value = n ?? 0), { immediate: true })

function applyCount() {
  const s = stack.value
  if (!s) return
  const target = Math.min(200, Math.max(0, Math.floor(countInput.value || 0)))
  const filled = s.cards.filter((c) => !isCardEmpty(c)).length
  if (target < filled && !confirm(`This removes ${filled - target} card(s) that already have content. Continue?`)) {
    countInput.value = s.cards.length
    return
  }
  s.cards = resizeCards(s.cards, target)
}

const bulkText = ref('')
const bulkCount = computed(() => cardsFromLines(bulkText.value).length)
function addBulk(replace: boolean) {
  if (!stack.value || !bulkCount.value) return
  const cards = cardsFromLines(bulkText.value)
  if (replace) {
    if (stack.value.cards.some((c) => !isCardEmpty(c)) && !confirm('Replace all cards in this stack?')) return
    stack.value.cards = cards
  } else {
    // Fill blank cards first, then append the rest.
    const blanks = stack.value.cards.filter(isCardEmpty)
    stack.value.cards = [...stack.value.cards.filter((c) => !isCardEmpty(c)), ...cards, ...blanks.slice(cards.length)]
  }
  bulkText.value = ''
}

function moveCard(i: number, delta: number) {
  const cards = stack.value?.cards
  if (!cards) return
  const j = i + delta
  if (j < 0 || j >= cards.length) return
  const [c] = cards.splice(i, 1)
  cards.splice(j, 0, c!)
}
function duplicateCard(i: number) {
  const cards = stack.value?.cards
  if (!cards) return
  const copy = JSON.parse(JSON.stringify(cards[i]))
  copy.id = uid('card')
  for (const b of copy.blocks) b.id = uid('blk')
  cards.splice(i + 1, 0, copy)
}

// ----- Play settings -----
const FLOWS: { key: PlaySettings['flow']; title: string; text: string }[] = [
  { key: 'reveal', title: 'Face-down pile', text: 'Click to reveal a card, click again to deal the next one.' },
  { key: 'continuous', title: 'Continuous flip', text: 'Every click flips the card straight to the next prompt.' },
]

// ----- Details -----
const tagsText = computed({
  get: () => deck.value?.tags.join(', ') ?? '',
  set: (v: string) => deck.value && (deck.value.tags = v.split(',').map((t) => t.trim()).filter(Boolean)),
})

function exportDeck() {
  const json = deck.value && store.exportJson(deck.value.id)
  if (!json || !deck.value) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  a.download = `${deck.value.title.replace(/[^\w-]+/g, '-').toLowerCase() || 'deck'}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}
async function deleteDeck() {
  if (!deck.value || !confirm(`Delete “${deck.value.title}”? This cannot be undone.`)) return
  await store.remove(deck.value.id)
  void router.push('/tools/prompt-cards')
}

// ----- Preview -----
const previewStyle = computed(() => (deck.value ? { ...themeVars(deck.value.theme), '--play-ink': readableOn(deck.value.theme.pageBg), '--stack-max': '300px' } : {}))
const totalCards = computed(() => deck.value?.stacks.reduce((n, s) => n + s.cards.length, 0) ?? 0)
</script>

<template>
  <div v-if="!deck && store.loaded" class="container page">
    <h1>Deck not found</h1>
    <RouterLink to="/tools/prompt-cards">Back to your decks</RouterLink>
  </div>

  <div v-else-if="deck" class="editor container">
    <header class="editor__top">
      <RouterLink to="/tools/prompt-cards" class="back-link">← All decks</RouterLink>
      <input v-model="deck.title" class="editor__title" aria-label="Deck title" placeholder="Deck title" />
      <span class="save-state" :class="{ error: store.saveError }" role="status">
        {{ store.saveError ?? (store.saving ? 'Saving…' : 'Saved') }}
      </span>
      <RouterLink :to="`/tools/prompt-cards/${deck.id}/play`" class="btn btn-primary">▶ Present</RouterLink>
    </header>

    <div class="editor__grid">
      <section class="editor__panel">
        <nav class="tabs" role="tablist">
          <button v-for="t in TABS" :key="t.key" type="button" role="tab" :aria-selected="tab === t.key" @click="tab = t.key">{{ t.label }}</button>
        </nav>

        <!-- CARDS -->
        <div v-if="tab === 'cards' && stack" class="tab-body">
          <div class="stack-tabs" role="group" aria-label="Stacks">
            <div v-for="s in deck.stacks" :key="s.id" class="stack-chip" :class="{ active: s.id === stack.id, off: !s.enabled }" :style="{ '--chip': s.color ?? deck.theme.backBg }">
              <input type="checkbox" :checked="s.enabled" :aria-label="`Show ${s.name} when presenting`" title="Show when presenting" @change="s.enabled = !s.enabled" />
              <button type="button" @click="stackId = s.id">{{ s.name }} <small>({{ s.cards.length }})</small></button>
            </div>
            <button type="button" class="chip-btn" @click="addStack">+ Stack</button>
          </div>
          <p class="hint">Use several stacks to combine prompts (e.g. <em>who</em> + <em>where</em> + <em>what</em>). Untick a stack to hide it when presenting.</p>

          <fieldset class="stack-settings">
            <legend>Stack settings</legend>
            <div class="field-row">
              <label class="stacked-field grow">Name <input v-model="stack.name" type="text" /></label>
              <label class="stacked-field" style="width: 7rem">Back label <input v-model="stack.backLabel" type="text" maxlength="12" placeholder="? or emoji" /></label>
              <label class="stacked-field">
                Back colour
                <span class="inline-field">
                  <input type="color" :value="stack.color ?? deck.theme.backBg" @input="stack.color = ($event.target as HTMLInputElement).value" />
                  <button v-if="stack.color" type="button" class="link-btn" @click="stack.color = undefined">reset</button>
                </span>
              </label>
            </div>
            <div class="field-row">
              <label class="inline-field">
                Number of cards
                <input v-model.number="countInput" type="number" min="0" max="200" style="width: 5rem" @keydown.enter="applyCount" />
                <button type="button" class="btn btn-small" :disabled="countInput === stack.cards.length" @click="applyCount">Set</button>
              </label>
              <button v-if="deck.stacks.length > 1" type="button" class="link-btn danger" @click="removeStack">Delete stack</button>
            </div>
          </fieldset>

          <fieldset>
            <legend>Quick add</legend>
            <textarea v-model="bulkText" rows="4" placeholder="Paste or type prompts — one per line.&#10;e.g.&#10;Describe your favourite place&#10;What did you do last weekend?" />
            <div class="field-row">
              <button type="button" class="btn btn-small btn-primary" :disabled="!bulkCount" @click="addBulk(false)">Add {{ bulkCount || '' }} card{{ bulkCount === 1 ? '' : 's' }}</button>
              <button type="button" class="btn btn-small" :disabled="!bulkCount" @click="addBulk(true)">Replace stack</button>
            </div>
          </fieldset>

          <div class="card-list">
            <CardEditor
              v-for="(card, i) in stack.cards"
              :key="card.id"
              :card="card"
              :index="i"
              :total="stack.cards.length"
              :default-color="deck.theme.faceBg"
              @remove="stack.cards.splice(i, 1)"
              @duplicate="duplicateCard(i)"
              @move="moveCard(i, $event)"
            />
            <button type="button" class="add-card" @click="stack.cards.push(createCard())">+ Add card</button>
          </div>
        </div>

        <!-- DESIGN -->
        <div v-else-if="tab === 'design'" class="tab-body">
          <ThemeEditor :theme="deck.theme" />
        </div>

        <!-- PLAY -->
        <div v-else-if="tab === 'play'" class="tab-body">
          <fieldset>
            <legend>How cards flip</legend>
            <label v-for="f in FLOWS" :key="f.key" class="radio-card" :class="{ selected: deck.play.flow === f.key }">
              <input v-model="deck.play.flow" type="radio" :value="f.key" name="flow" />
              <span><strong>{{ f.title }}</strong><br /><small>{{ f.text }}</small></span>
            </label>
          </fieldset>
          <fieldset>
            <legend>Each round</legend>
            <label class="inline-field"><input v-model="deck.play.shuffle" type="checkbox" /> Shuffle cards</label>
            <label class="inline-field">
              Draw
              <input v-model.number="deck.play.drawCount" type="number" min="0" max="200" style="width: 5rem" />
              cards per stack <small class="hint">(0 = all)</small>
            </label>
            <label class="inline-field">
              Speaking timer
              <input v-model.number="deck.play.timerSeconds" type="number" min="0" max="600" step="5" style="width: 5rem" />
              seconds <small class="hint">(0 = off)</small>
            </label>
          </fieldset>
          <fieldset>
            <legend>Display</legend>
            <label class="inline-field"><input v-model="deck.play.showProgress" type="checkbox" /> Show progress (3 / 10)</label>
            <label class="inline-field"><input v-model="deck.play.showNotes" type="checkbox" /> Show teacher notes on cards</label>
          </fieldset>
        </div>

        <!-- DETAILS -->
        <div v-else class="tab-body">
          <label class="stacked-field">Description <textarea v-model="deck.description" rows="3" placeholder="How to use this deck in class" /></label>
          <div class="field-row">
            <label class="stacked-field">Level <input v-model="deck.level" type="text" placeholder="e.g. A2, B1, Year 5" /></label>
            <label class="stacked-field grow">Tags <input v-model="tagsText" type="text" placeholder="speaking, warm-up, past simple" /></label>
          </div>
          <fieldset>
            <legend>Share &amp; back up</legend>
            <p class="hint">Download the deck as a file to back it up or send it to a colleague. They can import it from the deck library.</p>
            <button type="button" class="btn btn-small" @click="exportDeck">Download deck file</button>
          </fieldset>
          <button type="button" class="btn btn-small btn-danger" @click="deleteDeck">Delete deck</button>
        </div>
      </section>

      <aside class="editor__preview" :style="previewStyle" aria-label="Live preview">
        <div class="preview__head">
          <strong>Live preview</strong>
          <span>{{ deck.stacks.length }} stack{{ deck.stacks.length === 1 ? '' : 's' }} · {{ totalCards }} cards</span>
        </div>
        <CardStack v-if="stack" :key="stack.id" :stack="stack" :play="deck.play" :theme="deck.theme" />
        <p class="preview__hint">Click the card to try it.</p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.editor {
  padding-block: 1.25rem 3rem;
}
.editor__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.editor__title {
  flex: 1 1 14rem;
  min-width: 0;
  font-family: inherit;
  color: inherit;
  font-size: 1.4rem;
  font-weight: 700;
  border: 1px solid transparent;
  background: transparent;
  padding: 0.3rem 0.5rem;
  border-radius: 8px;
}
.editor__title:hover,
.editor__title:focus {
  border-color: var(--line);
  background: var(--surface);
}
.save-state {
  font-size: 0.8rem;
  color: var(--muted);
}
.save-state.error {
  color: #b91c1c;
}
.editor__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 1.5rem;
  align-items: start;
}
@media (max-width: 900px) {
  .editor__grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .editor__preview {
    order: -1;
    position: static !important;
  }
}
.editor__panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow: hidden;
}
.tabs {
  display: flex;
  overflow-x: auto;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}
.tabs button {
  flex: 1 0 auto;
  padding: 0.8rem 1rem;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  border-bottom: 3px solid transparent;
}
.tabs button[aria-selected='true'] {
  color: var(--brand);
  border-bottom-color: var(--brand);
  background: var(--surface);
}
.tab-body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.stack-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.stack-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.3rem 0.2rem 0.55rem;
  border-radius: 999px;
  border: 2px solid var(--chip);
}
.stack-chip.active {
  background: color-mix(in srgb, var(--chip) 18%, transparent);
}
.stack-chip.off button {
  text-decoration: line-through;
  opacity: 0.6;
}
.stack-chip input {
  accent-color: var(--chip);
}
.stack-chip button {
  border: 0;
  background: none;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.15rem 0.35rem;
}
.card-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.add-card {
  border: 2px dashed var(--line);
  background: none;
  border-radius: 12px;
  padding: 0.9rem;
  font: inherit;
  color: var(--muted);
  cursor: pointer;
}
.add-card:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.radio-card {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 10px;
  cursor: pointer;
}
.radio-card.selected {
  border-color: var(--brand);
  background: color-mix(in srgb, var(--brand) 6%, transparent);
}
.editor__preview {
  position: sticky;
  top: calc(var(--header-h) + 1rem);
  background: var(--page-bg);
  color: var(--play-ink);
  border-radius: 16px;
  padding: 1rem 1rem 1.25rem;
  font-family: var(--card-font);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
}
.preview__head {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  font-family: var(--font-ui);
}
.preview__hint {
  text-align: center;
  font-size: 0.75rem;
  opacity: 0.6;
  margin: 0;
  font-family: var(--font-ui);
}
.danger {
  color: #b91c1c;
}
</style>
