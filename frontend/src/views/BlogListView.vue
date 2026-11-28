<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { contentApi } from '@/api/content'
import PostCard from '@/components/content/PostCard.vue'
import { useAsync } from '@/composables/useAsync'

const route = useRoute()
const tag = computed(() => (typeof route.query.tag === 'string' ? route.query.tag : undefined))
const { data: posts, loading, error } = useAsync(() => contentApi.listPosts(tag.value), [tag])
</script>

<template>
  <div class="container-site page">
    <p class="eyebrow">Blog</p>
    <h1 class="mt-2">Ideas for the language classroom</h1>
    <p v-if="tag" class="text-muted">
      Posts tagged <span class="pill">{{ tag }}</span> · <RouterLink to="/blog">show all</RouterLink>
    </p>
    <p v-if="loading" class="text-muted">Loading…</p>
    <p v-else-if="error" class="text-muted">{{ error }}</p>
    <p v-else-if="!posts?.length" class="text-muted">No posts yet.</p>
    <div class="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
      <PostCard v-for="p in posts ?? []" :key="p.id" :post="p" :heading-level="2" />
    </div>
  </div>
</template>
