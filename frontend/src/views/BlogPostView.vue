<script setup lang="ts">
import { contentApi } from '@/api/content'
import MarkdownText from '@/components/content/MarkdownText.vue'
import { useAsync } from '@/composables/useAsync'
import { setPageTitle } from '@/router'
import { watch } from 'vue'
import { formatDate } from '@/utils/format'

const props = defineProps<{ slug: string }>()
const { data: post, loading, error } = useAsync(() => contentApi.getPost(props.slug), [() => props.slug])
watch(post, (p) => p && setPageTitle(p.title))
</script>

<template>
  <article class="container-site page max-w-3xl">
    <RouterLink to="/blog" class="text-sm no-underline">← All posts</RouterLink>
    <p v-if="loading" class="text-muted">Loading…</p>
    <p v-else-if="error" class="text-muted">{{ error }}</p>
    <template v-else-if="post">
      <header>
        <h1 class="mt-4 mb-3">{{ post.title }}</h1>
        <p class="flex flex-wrap items-center gap-2 text-sm text-muted">
          <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time> · {{ post.author.name }}
          <RouterLink v-for="t in post.tags" :key="t" :to="{ path: '/blog', query: { tag: t } }" class="pill">{{ t }}</RouterLink>
        </p>
      </header>
      <img v-if="post.coverImage" :src="post.coverImage" alt="" class="my-4 w-full rounded-card" />
      <MarkdownText :source="post.body" />
    </template>
    <template v-else>
      <h1>Post not found</h1>
      <p class="text-muted">It may have been moved or unpublished.</p>
    </template>
  </article>
</template>
