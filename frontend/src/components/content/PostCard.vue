<script setup lang="ts">
import type { BlogPostSummary } from '@/types/content'
import { formatDate } from '@/utils/format'

defineProps<{ post: BlogPostSummary }>()
</script>

<template>
  <article class="post-card">
    <p class="post-card__meta">
      <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
      <span v-for="t in post.tags" :key="t" class="pill">{{ t }}</span>
    </p>
    <h3><RouterLink :to="`/blog/${post.slug}`">{{ post.title }}</RouterLink></h3>
    <p class="post-card__excerpt">{{ post.excerpt }}</p>
  </article>
</template>

<style scoped>
.post-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 1.25rem;
  transition: transform 0.15s, box-shadow 0.15s;
}
.post-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px -16px rgb(0 0 0 / 0.4);
}
.post-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
  margin: 0;
  font-size: 0.8rem;
  color: var(--muted);
}
h3 {
  margin: 0.5rem 0;
  font-size: 1.15rem;
}
h3 a {
  color: var(--ink);
  text-decoration: none;
}
h3 a::after {
  content: '';
  position: absolute;
  inset: 0;
}
.post-card__excerpt {
  margin: 0;
  color: var(--muted);
  font-size: 0.95rem;
}
</style>
