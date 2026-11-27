<script setup lang="ts">
import { contentApi } from '@/api/content'
import MarkdownText from '@/components/content/MarkdownText.vue'
import { useAsync } from '@/composables/useAsync'
import { formatDate } from '@/utils/format'

const props = defineProps<{ slug: string }>()
const { data: post, loading, error } = useAsync(() => contentApi.getPost(props.slug), [() => props.slug])
</script>

<template>
  <article class="container page post">
    <RouterLink to="/blog" class="back-link">← All posts</RouterLink>
    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="error" class="muted">{{ error }}</p>
    <template v-else-if="post">
      <header>
        <h1>{{ post.title }}</h1>
        <p class="meta">
          <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time> · {{ post.author.name }}
          <RouterLink v-for="t in post.tags" :key="t" :to="{ path: '/blog', query: { tag: t } }" class="pill">{{ t }}</RouterLink>
        </p>
      </header>
      <img v-if="post.coverImage" :src="post.coverImage" alt="" class="cover" />
      <MarkdownText :source="post.body" />
    </template>
    <template v-else>
      <h1>Post not found</h1>
      <p class="muted">It may have been moved or unpublished.</p>
    </template>
  </article>
</template>

<style scoped>
.post {
  max-width: 760px;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  color: var(--muted);
  font-size: 0.9rem;
}
.meta .pill {
  text-decoration: none;
}
.cover {
  width: 100%;
  border-radius: 16px;
  margin: 1rem 0;
}
</style>
