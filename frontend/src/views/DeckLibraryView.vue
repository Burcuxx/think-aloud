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
  <div class="container-site page">
    <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">Teacher tools</p>
        <h1 class="mt-2 mb-1">Prompt cards</h1>
        <p class="m-0 max-w-2xl text-muted">
          Build flip-card decks with words, pictures, audio or video. Combine stacks, choose your colours and fonts, then present them to your class.
        </p>
      </div>
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary" @click="newDeck">+ New deck</button>
        <label class="btn">Import deck<input type="file" accept="application/json,.json" hidden @change="onImport" /></label>
      </div>
    </header>
    <p v-if="importError" class="text-danger" role="alert">{{ importError }}</p>

    <input
      v-if="store.decks.length > 3"
      v-model="query"
      type="search"
      class="mb-5"
      placeholder="Search decks by title, level or tag…"
      aria-label="Search decks"
    />

    <p v-if="!store.loaded" class="text-muted">Loading…</p>
    <p v-else-if="!decks.length" class="text-muted">No decks yet. Create your first one!</p>

    <ul class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5 p-0">
      <li v-for="d in decks" :key="d.id" class="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
        <RouterLink
          :to="`/tools/prompt-cards/${d.id}/play`"
          class="group flex h-[170px] items-center justify-center p-4"
          :style="{ ...themeVars(d.theme), background: d.theme.pageBg }"
          tabindex="-1"
          aria-hidden="true"
        >
          <div
            v-for="(s, i) in d.stacks.filter((s) => s.enabled).slice(0, 3)"
            :key="s.id"
            class="-ml-[18px] aspect-5/7 w-[82px] translate-y-[calc(var(--i)*2px)] rotate-[calc((var(--i)-1)*8deg)] overflow-hidden rounded-xl shadow-float transition-transform first:ml-0 group-hover:-translate-y-1 group-hover:rotate-[calc((var(--i)-1)*14deg)] [--card-radius:12px]"
            :style="{ '--i': i }"
          >
            <CardBack :label="s.backLabel" :color="s.color" :pattern="d.theme.backPattern" />
          </div>
        </RouterLink>
        <div class="flex flex-1 flex-col gap-1.5 p-4">
          <h2 class="m-0 text-lg">{{ d.title }}</h2>
          <p class="m-0 flex items-center gap-1.5 text-xs text-muted">
            <span v-if="d.level" class="pill">{{ d.level }}</span>
            {{ d.stacks.length }} stack{{ d.stacks.length === 1 ? '' : 's' }} · {{ cardCount(d) }} cards
          </p>
          <p v-if="d.description" class="m-0 flex-1 text-sm text-muted">{{ d.description }}</p>
          <div class="mt-2 flex flex-wrap items-center gap-1.5">
            <RouterLink :to="`/tools/prompt-cards/${d.id}/play`" class="btn btn-sm btn-primary">▶ Present<span class="sr-only"> {{ d.title }}</span></RouterLink>
            <RouterLink :to="`/tools/prompt-cards/${d.id}/edit`" class="btn btn-sm">Edit<span class="sr-only"> {{ d.title }}</span></RouterLink>
            <button type="button" class="btn btn-sm" @click="store.duplicate(d.id)">Duplicate<span class="sr-only"> {{ d.title }}</span></button>
            <button type="button" class="link-btn ml-auto text-danger" @click="remove(d)">Delete<span class="sr-only"> {{ d.title }}</span></button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
