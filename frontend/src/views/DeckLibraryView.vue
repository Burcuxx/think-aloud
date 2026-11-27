<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import CardBack from '@/components/cards/CardBack.vue'
import { useDecksStore } from '@/stores/decks'
import type { Deck } from '@/types/deck'
import { ensureFontLoaded } from '@/utils/fonts'
import { themeVars } from '@/utils/theme'

const store = useDecksStore()
const router = useRouter()
const importError = ref<string | null>(null)
const query = ref('')

onMounted(async () => {
  await store.load()
  store.decks.forEach((d) => ensureFontLoaded(d.theme.font))
})

const decks = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = [...store.decks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  if (!q) return list
  return list.filter((d) => [d.title, d.description, d.level, ...d.tags].join(' ').toLowerCase().includes(q))
})

const cardCount = (d: Deck) => d.stacks.reduce((n, s) => n + s.cards.length, 0)

async function newDeck() {
  const deck = await store.create()
  void router.push(`/tools/prompt-cards/${deck.id}/edit`)
}

async function onImport(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  importError.value = null
  try {
    const deck = await store.importJson(await file.text())
    void router.push(`/tools/prompt-cards/${deck.id}/edit`)
  } catch {
    importError.value = 'That file is not a Think Aloud deck.'
  }
}

async function remove(d: Deck) {
  if (confirm(`Delete “${d.title}”? This cannot be undone.`)) await store.remove(d.id)
}
</script>

<template>
  <div class="container page">
    <header class="lib-head">
      <div>
        <p class="eyebrow">Teacher tools</p>
        <h1>Prompt cards</h1>
        <p class="lead">Build flip-card decks with words, pictures, audio or video. Combine stacks, choose your colours and fonts, then present them to your class.</p>
      </div>
      <div class="lib-actions">
        <button type="button" class="btn btn-primary" @click="newDeck">+ New deck</button>
        <label class="btn">Import deck<input type="file" accept="application/json,.json" hidden @change="onImport" /></label>
      </div>
    </header>
    <p v-if="importError" class="error" role="alert">{{ importError }}</p>

    <input v-if="store.decks.length > 3" v-model="query" type="search" class="search" placeholder="Search decks by title, level or tag…" aria-label="Search decks" />

    <p v-if="!store.loaded" class="muted">Loading…</p>
    <p v-else-if="!decks.length" class="muted">No decks yet. Create your first one!</p>

    <ul class="deck-grid">
      <li v-for="d in decks" :key="d.id" class="deck-tile">
        <RouterLink :to="`/tools/prompt-cards/${d.id}/play`" class="deck-tile__art" :style="{ ...themeVars(d.theme), background: d.theme.pageBg }" :aria-label="`Present ${d.title}`">
          <div v-for="(s, i) in d.stacks.filter((s) => s.enabled).slice(0, 3)" :key="s.id" class="mini-card" :style="{ '--i': i }">
            <CardBack :label="s.backLabel" :color="s.color" :pattern="d.theme.backPattern" />
          </div>
        </RouterLink>
        <div class="deck-tile__body">
          <h2>{{ d.title }}</h2>
          <p class="meta">
            <span v-if="d.level" class="pill">{{ d.level }}</span>
            {{ d.stacks.length }} stack{{ d.stacks.length === 1 ? '' : 's' }} · {{ cardCount(d) }} cards
          </p>
          <p v-if="d.description" class="desc">{{ d.description }}</p>
          <div class="deck-tile__actions">
            <RouterLink :to="`/tools/prompt-cards/${d.id}/play`" class="btn btn-small btn-primary">▶ Present</RouterLink>
            <RouterLink :to="`/tools/prompt-cards/${d.id}/edit`" class="btn btn-small">Edit</RouterLink>
            <button type="button" class="btn btn-small" @click="store.duplicate(d.id)">Duplicate</button>
            <button type="button" class="link-btn danger" @click="remove(d)">Delete</button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.lib-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.lib-head h1 {
  margin: 0 0 0.25rem;
}
.lead {
  max-width: 40rem;
  color: var(--muted);
  margin: 0;
}
.lib-actions {
  display: flex;
  gap: 0.5rem;
}
.search {
  width: 100%;
  margin-bottom: 1.25rem;
}
.deck-grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: 1.25rem;
}
.deck-tile {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.deck-tile__art {
  height: 170px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
}
.mini-card {
  width: 82px;
  aspect-ratio: 5 / 7;
  border-radius: calc(var(--card-radius) * 0.5);
  overflow: hidden;
  margin-left: -18px;
  transform: rotate(calc((var(--i) - 1) * 8deg)) translateY(calc(var(--i) * 2px));
  box-shadow: 0 6px 16px -8px rgb(0 0 0 / 0.5);
  --card-radius: 12px;
  transition: transform 0.2s;
}
.mini-card:first-child {
  margin-left: 0;
}
.mini-card :deep(.card-back) {
  padding: 10%;
}
.deck-tile__art:hover .mini-card {
  transform: rotate(calc((var(--i) - 1) * 14deg)) translateY(-4px);
}
.deck-tile__body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}
.deck-tile__body h2 {
  font-size: 1.1rem;
  margin: 0;
}
.meta {
  margin: 0;
  font-size: 0.8rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.desc {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
  flex: 1;
}
.deck-tile__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
  margin-top: 0.5rem;
}
.danger {
  color: #b91c1c;
  margin-left: auto;
}
.error {
  color: #b91c1c;
}
</style>
