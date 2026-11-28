<script setup lang="ts">
import { contentApi } from '@/api/content'
import { useAsync } from '@/composables/useAsync'

const { data: tools, loading, error } = useAsync(() => contentApi.listTools())
</script>

<template>
  <div class="container-site page">
    <p class="eyebrow">Teacher tools</p>
    <h1 class="mt-2">Tools for language production</h1>
    <p class="mb-8 max-w-2xl text-muted">Adaptable activities you can make your own: your content, your colours, your class.</p>
    <p v-if="loading" class="text-muted">Loading…</p>
    <p v-else-if="error" class="text-muted">{{ error }}</p>
    <ul class="grid list-none gap-4 p-0">
      <li
        v-for="t in tools ?? []"
        :key="t.slug"
        class="flex items-start gap-5 rounded-card border border-line bg-surface px-6 py-5"
        :class="{ 'border-dashed border-field': t.status !== 'live' }"
      >
        <span class="text-4xl leading-none" aria-hidden="true">{{ t.icon }}</span>
        <div>
          <h2 class="mt-0 mb-1 text-xl">
            {{ t.name }} <span v-if="t.status !== 'live'" class="pill">Coming soon</span>
          </h2>
          <p class="mt-0 mb-3 text-muted">{{ t.summary }}</p>
          <RouterLink v-if="t.route" :to="t.route" class="btn btn-primary btn-sm">Open {{ t.name.toLowerCase() }}</RouterLink>
        </div>
      </li>
    </ul>
  </div>
</template>
