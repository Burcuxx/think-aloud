<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CardEditor from '@/components/cards/CardEditor.vue'
import CardStack from '@/components/cards/CardStack.vue'
import ThemeEditor from '@/components/cards/ThemeEditor.vue'
import { setPageTitle } from '@/router'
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
watch(() => deck.value?.title, () => { const d = deck.value; if (d) setPageTitle(`Edit ${d.title}`) }, { immediate: true })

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
  <div v-if="!deck && store.loaded" class="container-site page">
    <h1>Deck not found</h1>
    <RouterLink to="/tools/prompt-cards">Back to your decks</RouterLink>
  </div>

  <div v-else-if="deck" class="container-site pt-5 pb-12">
    <h1 class="sr-only">Edit deck: {{ deck.title }}</h1>
    <header class="mb-4 flex flex-wrap items-center gap-3">
      <RouterLink to="/tools/prompt-cards" class="text-sm no-underline">← All decks</RouterLink>
      <input
        v-model="deck.title"
        class="min-w-0 flex-[1_1_14rem] border-transparent bg-transparent text-2xl font-bold hover:border-line hover:bg-surface focus:border-line focus:bg-surface"
        aria-label="Deck title"
        placeholder="Deck title"
      />
      <span class="text-xs" :class="store.saveError ? 'text-danger' : 'text-muted'" role="status">
        {{ store.saveError ?? (store.saving ? 'Saving…' : 'Saved') }}
      </span>
      <RouterLink :to="`/tools/prompt-cards/${deck.id}/play`" class="btn btn-primary">▶ Present</RouterLink>
    </header>

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section class="overflow-hidden rounded-card border border-line bg-surface">
        <nav class="flex overflow-x-auto border-b border-line bg-surface-2" role="tablist">
          <button
            v-for="t in TABS"
            :key="t.key"
            type="button"
            role="tab"
            :aria-selected="tab === t.key"
            class="flex-[1_0_auto] cursor-pointer border-0 border-b-3 border-transparent bg-transparent px-4 py-3 font-semibold text-muted aria-selected:border-navy aria-selected:bg-surface aria-selected:text-navy"
            @click="tab = t.key"
          >
            {{ t.label }}
          </button>
        </nav>

        <!-- CARDS -->
        <div v-if="tab === 'cards' && stack" class="flex flex-col gap-4 p-4">
          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Stacks">
            <div
              v-for="s in deck.stacks"
              :key="s.id"
              class="inline-flex items-center gap-1 rounded-full border-2 border-(--chip) py-0.5 pr-1 pl-2"
              :class="{ 'bg-(--chip)/20': s.id === stack.id }"
              :style="{ '--chip': s.color ?? deck.theme.backBg }"
            >
              <input
                type="checkbox"
                class="accent-(--chip)"
                :checked="s.enabled"
                :aria-label="`Show ${s.name} when presenting`"
                title="Show when presenting"
                @change="s.enabled = !s.enabled"
              />
              <button
                type="button"
                class="cursor-pointer border-0 bg-transparent px-1.5 py-0.5 text-sm font-semibold"
                :class="{ 'text-muted line-through': !s.enabled }"
                @click="stackId = s.id"
              >
                {{ s.name }} <small>({{ s.cards.length }})</small>
              </button>
            </div>
            <button type="button" class="chip-btn" @click="addStack">+ Stack</button>
          </div>
          <p class="hint">
            Use several stacks to combine prompts (e.g. <em>who</em> + <em>where</em> + <em>what</em>). Untick a stack to hide it when presenting.
          </p>

          <fieldset>
            <legend>Stack settings</legend>
            <div class="flex flex-wrap items-end gap-3">
              <label class="field flex-[1_1_12rem]">Name <input v-model="stack.name" type="text" /></label>
              <label class="field w-28">Back label <input v-model="stack.backLabel" type="text" maxlength="12" placeholder="? or emoji" /></label>
              <label class="field">
                Back colour
                <span class="field-inline">
                  <input
                    type="color"
                    :value="stack.color ?? deck.theme.backBg"
                    @input="stack.color = ($event.target as HTMLInputElement).value"
                  />
                  <button v-if="stack.color" type="button" class="link-btn" @click="stack.color = undefined">reset</button>
                </span>
              </label>
            </div>
            <div class="flex flex-wrap items-end gap-3">
              <label class="field-inline">
                Number of cards
                <input v-model.number="countInput" type="number" min="0" max="200" class="w-20" @keydown.enter="applyCount" />
                <button type="button" class="btn btn-sm" :disabled="countInput === stack.cards.length" @click="applyCount">Set</button>
              </label>
              <button v-if="deck.stacks.length > 1" type="button" class="link-btn text-danger" @click="removeStack">Delete stack</button>
            </div>
          </fieldset>

          <fieldset>
            <legend>Quick add</legend>
            <textarea
              v-model="bulkText"
              rows="4"
              placeholder="Paste or type prompts — one per line.&#10;e.g.&#10;Describe your favourite place&#10;What did you do last weekend?"
            />
            <div class="flex flex-wrap gap-3">
              <button type="button" class="btn btn-sm btn-primary" :disabled="!bulkCount" @click="addBulk(false)">
                Add {{ bulkCount || '' }} card{{ bulkCount === 1 ? '' : 's' }}
              </button>
              <button type="button" class="btn btn-sm" :disabled="!bulkCount" @click="addBulk(true)">Replace stack</button>
            </div>
          </fieldset>

          <div class="flex flex-col gap-2.5">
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
            <button
              type="button"
              class="cursor-pointer rounded-xl border-2 border-dashed border-line bg-transparent p-3.5 text-muted hover:border-navy hover:text-navy"
              @click="stack.cards.push(createCard())"
            >
              + Add card
            </button>
          </div>
        </div>

        <!-- DESIGN -->
        <div v-else-if="tab === 'design'" class="p-4">
          <ThemeEditor :theme="deck.theme" />
        </div>

        <!-- PLAY -->
        <div v-else-if="tab === 'play'" class="flex flex-col gap-4 p-4">
          <fieldset>
            <legend>How cards flip</legend>
            <label
              v-for="f in FLOWS"
              :key="f.key"
              class="flex cursor-pointer items-start gap-2.5 rounded-control border px-3 py-2.5"
              :class="deck.play.flow === f.key ? 'border-navy bg-navy/5' : 'border-line'"
            >
              <input v-model="deck.play.flow" type="radio" :value="f.key" name="flow" class="mt-1" />
              <span><strong>{{ f.title }}</strong><br /><small>{{ f.text }}</small></span>
            </label>
          </fieldset>
          <fieldset>
            <legend>Each round</legend>
            <label class="field-inline"><input v-model="deck.play.shuffle" type="checkbox" /> Shuffle cards</label>
            <label class="field-inline">
              Draw
              <input v-model.number="deck.play.drawCount" type="number" min="0" max="200" class="w-20" />
              cards per stack <small class="hint">(0 = all)</small>
            </label>
            <label class="field-inline">
              Speaking timer
              <input v-model.number="deck.play.timerSeconds" type="number" min="0" max="600" step="5" class="w-20" />
              seconds <small class="hint">(0 = off)</small>
            </label>
          </fieldset>
          <fieldset>
            <legend>Display</legend>
            <label class="field-inline"><input v-model="deck.play.showProgress" type="checkbox" /> Show progress (3 / 10)</label>
            <label class="field-inline"><input v-model="deck.play.showNotes" type="checkbox" /> Show teacher notes on cards</label>
          </fieldset>
        </div>

        <!-- DETAILS -->
        <div v-else class="flex flex-col gap-4 p-4">
          <label class="field">Description <textarea v-model="deck.description" rows="3" placeholder="How to use this deck in class" /></label>
          <div class="flex flex-wrap items-end gap-3">
            <label class="field">Level <input v-model="deck.level" type="text" placeholder="e.g. A2, B1, Year 5" /></label>
            <label class="field flex-[1_1_12rem]">Tags <input v-model="tagsText" type="text" placeholder="speaking, warm-up, past simple" /></label>
          </div>
          <fieldset>
            <legend>Share &amp; back up</legend>
            <p class="hint">Download the deck as a file to back it up or send it to a colleague. They can import it from the deck library.</p>
            <button type="button" class="btn btn-sm self-start" @click="exportDeck">Download deck file</button>
          </fieldset>
          <button type="button" class="btn btn-sm btn-danger" @click="deleteDeck">Delete deck</button>
        </div>
      </section>

      <aside
        class="-order-1 flex flex-col gap-3 rounded-card bg-(--page-bg) px-4 pt-4 pb-5 font-(family-name:--card-font) text-(--play-ink) shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] lg:sticky lg:top-[calc(var(--header-total)+1rem)] lg:order-none"
        :style="previewStyle"
        aria-label="Live preview"
      >
        <div class="flex justify-between font-sans text-xs">
          <strong>Live preview</strong>
          <span>{{ deck.stacks.length }} stack{{ deck.stacks.length === 1 ? '' : 's' }} · {{ totalCards }} cards</span>
        </div>
        <CardStack v-if="stack" :key="stack.id" :stack="stack" :play="deck.play" :theme="deck.theme" />
        <p class="m-0 text-center font-sans text-xs opacity-60">Click the card to try it.</p>
      </aside>
    </div>
  </div>
</template>
