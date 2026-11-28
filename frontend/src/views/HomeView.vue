<script setup lang="ts">
import { contentApi } from '@/api/content'
import HeroCards from '@/components/brand/HeroCards.vue'
import PostCard from '@/components/content/PostCard.vue'
import { useAsync } from '@/composables/useAsync'

const { data: tools } = useAsync(() => contentApi.listTools())

const { data: posts } = useAsync(async () => (await contentApi.listPosts()).slice(0, 3))
</script>

<template>
  <section
    class="border-b border-line bg-[radial-gradient(circle_at_85%_25%,color-mix(in_srgb,var(--color-sky)_18%,transparent)_0,transparent_45%),radial-gradient(circle_at_8%_95%,color-mix(in_srgb,var(--color-magenta)_14%,transparent)_0,transparent_40%)]"
  >
    <div class="container-site grid items-center gap-8 py-10 md:grid-cols-[1.2fr_1fr] md:py-16">
      <div>
        <p class="eyebrow">Your thoughts into words</p>
        <h1 class="mt-2 mb-4 text-[clamp(2rem,5vw,3.2rem)]">
          Interactive tools that get your students <span class="text-gradient">talking</span>.
        </h1>
        <p class="max-w-xl text-lg text-muted">
          Build flip-card decks with your own words, pictures, audio and video. Make them look the way your class needs, then present them in one
          click.
        </p>
        <div class="mt-6 flex flex-wrap gap-3">
          <RouterLink to="/tools/prompt-cards" class="btn btn-primary">Try prompt cards</RouterLink>
          <RouterLink to="/tools" class="btn">All tools</RouterLink>
        </div>
      </div>
      <HeroCards />
    </div>
  </section>

  <section class="container-site pt-12">
    <div class="mb-4 flex items-baseline justify-between">
      <h2 class="m-0">Teacher tools</h2>
      <RouterLink to="/tools">See all →</RouterLink>
    </div>
    <ul class="grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:grid-cols-4">
      <li
        v-for="t in tools ?? []"
        :key="t.slug"
        class="relative rounded-card border bg-surface p-4 sm:p-5"
        :class="t.status === 'live' ? 'border-line transition hover:-translate-y-0.5 hover:shadow-card' : 'border-dashed border-line opacity-70'"
      >
        <span class="text-3xl" aria-hidden="true">{{ t.icon }}</span>
        <h3 class="my-1.5 text-lg">
          <RouterLink v-if="t.route" :to="t.route" class="text-ink no-underline after:absolute after:inset-0">{{ t.name }}</RouterLink>
          <template v-else>{{ t.name }}</template>
        </h3>
        <p class="mt-0 mb-2 text-sm text-muted">{{ t.summary }}</p>
        <span v-if="t.status !== 'live'" class="pill">Coming soon</span>
      </li>
    </ul>
  </section>

  <section class="container-site pt-12 pb-16">
    <div class="mb-4 flex items-baseline justify-between">
      <h2 class="m-0">From the blog</h2>
      <RouterLink to="/blog">All posts →</RouterLink>
    </div>
    <div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
      <PostCard v-for="p in posts ?? []" :key="p.id" :post="p" />
    </div>
  </section>
</template>
