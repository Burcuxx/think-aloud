<script setup lang="ts">
import { contentApi } from '@/api/content'
import MarkdownText from '@/components/content/MarkdownText.vue'
import { useAsync } from '@/composables/useAsync'

const { data: about, loading, error } = useAsync(() => contentApi.getAbout())
</script>

<template>
  <div class="container-site page max-w-3xl">
    <p v-if="loading" class="text-muted">Loading…</p>
    <p v-else-if="error" class="text-muted">{{ error }}</p>
    <template v-else-if="about">
      <p class="eyebrow">About us</p>
      <h1 class="mt-2 mb-4">{{ about.title }}</h1>
      <p class="text-xl text-muted">{{ about.intro }}</p>
      <MarkdownText :source="about.body" />
      <h2 v-if="about.team.length" class="mt-10 mb-4">The team</h2>
      <ul class="grid list-none gap-4 p-0">
        <li v-for="m in about.team" :key="m.name" class="flex gap-4 rounded-card border border-line bg-surface p-4">
          <img v-if="m.avatar" :src="m.avatar" :alt="m.name" class="size-14 shrink-0 rounded-full object-cover" />
          <span v-else class="grid size-14 shrink-0 place-items-center rounded-full bg-navy text-xl font-bold text-white" aria-hidden="true">
            {{ m.name.charAt(0) }}
          </span>
          <div>
            <strong>{{ m.name }}</strong>
            <span class="block text-sm text-muted">{{ m.role }}</span>
            <p class="mt-1.5 mb-0">{{ m.bio }}</p>
          </div>
        </li>
      </ul>
    </template>
  </div>
</template>
