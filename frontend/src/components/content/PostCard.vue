<script setup lang="ts">
import type { BlogPostSummary } from '@/types/content'
import { formatDate } from '@/utils/format'

defineProps<{ post: BlogPostSummary }>()
</script>

<template>
  <article class="relative rounded-card border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:shadow-card">
    <p class="m-0 flex flex-wrap items-center gap-1.5 text-xs text-muted">
      <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
      <span v-for="t in post.tags" :key="t" class="pill">{{ t }}</span>
    </p>
    <h3 class="my-2 text-lg">
      <RouterLink :to="`/blog/${post.slug}`" class="text-ink no-underline after:absolute after:inset-0">{{ post.title }}</RouterLink>
    </h3>
    <p class="m-0 text-[0.95rem] text-muted">{{ post.excerpt }}</p>
  </article>
</template>
