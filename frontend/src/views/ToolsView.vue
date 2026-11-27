<script setup lang="ts">
import { contentApi } from '@/api/content'
import { useAsync } from '@/composables/useAsync'

const { data: tools, loading, error } = useAsync(() => contentApi.listTools())
</script>

<template>
  <div class="container page">
    <p class="eyebrow">Teacher tools</p>
    <h1>Tools for language production</h1>
    <p class="muted lead">Adaptable activities you can make your own: your content, your colours, your class.</p>
    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="error" class="muted">{{ error }}</p>
    <ul class="tools">
      <li v-for="t in tools ?? []" :key="t.slug" class="tool" :class="{ soon: t.status !== 'live' }">
        <span class="tool__icon" aria-hidden="true">{{ t.icon }}</span>
        <div>
          <h2>{{ t.name }} <span v-if="t.status !== 'live'" class="pill">Coming soon</span></h2>
          <p>{{ t.summary }}</p>
          <RouterLink v-if="t.route" :to="t.route" class="btn btn-primary btn-small">Open {{ t.name.toLowerCase() }}</RouterLink>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.lead {
  max-width: 40rem;
  margin-bottom: 2rem;
}
.tools {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 1rem;
}
.tool {
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 1.25rem 1.5rem;
}
.tool.soon {
  opacity: 0.7;
}
.tool__icon {
  font-size: 2.5rem;
  line-height: 1;
}
.tool h2 {
  margin: 0 0 0.3rem;
  font-size: 1.25rem;
}
.tool p {
  margin: 0 0 0.75rem;
  color: var(--muted);
}
</style>
