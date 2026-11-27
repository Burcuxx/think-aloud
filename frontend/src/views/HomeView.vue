<script setup lang="ts">
import { contentApi } from '@/api/content'
import PostCard from '@/components/content/PostCard.vue'
import { useAsync } from '@/composables/useAsync'

const { data: tools } = useAsync(() => contentApi.listTools())

// Decorative cards in the hero (dotted card-back look).
const heroCard = 'absolute grid aspect-5/7 w-[150px] place-items-center rounded-[18px] text-center font-bold shadow-float'
const dotted = 'bg-[radial-gradient(rgb(255_255_255/0.2)_2px,transparent_2.6px)] bg-size-[16px_16px] text-xl text-white'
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
      <div class="relative h-75" aria-hidden="true">
        <div :class="[heroCard, dotted, 'top-8 left-[6%] -rotate-10 bg-magenta']">Who?</div>
        <div :class="[heroCard, dotted, 'top-5 left-[30%] rotate-3 bg-sky']">Where?</div>
        <div :class="[heroCard, 'top-12 left-[54%] rotate-12 border-3 border-navy bg-white p-4 text-[1.05rem] leading-snug text-navy']">
          a nervous chef<br /><small class="font-medium text-muted">…at a wedding</small>
        </div>
      </div>
    </div>
  </section>

  <section class="container-site pt-12">
    <div class="mb-4 flex items-baseline justify-between">
      <h2 class="m-0">Teacher tools</h2>
      <RouterLink to="/tools">See all →</RouterLink>
    </div>
    <ul class="grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-4 p-0">
      <li
        v-for="t in tools ?? []"
        :key="t.slug"
        class="relative rounded-card border border-line bg-surface p-5"
        :class="{ 'opacity-70': t.status !== 'live' }"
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
