<script setup lang="ts">
import { contentApi } from '@/api/content'
import PostCard from '@/components/content/PostCard.vue'
import { useAsync } from '@/composables/useAsync'

const { data: tools } = useAsync(() => contentApi.listTools())
const { data: posts } = useAsync(async () => (await contentApi.listPosts()).slice(0, 3))
</script>

<template>
  <section class="hero">
    <div class="container hero__inner">
      <div class="hero__copy">
        <p class="eyebrow">Your thoughts into words</p>
        <h1>Interactive tools that get your students <span class="text-gradient">talking</span>.</h1>
        <p class="hero__lead">Build flip-card decks with your own words, pictures, audio and video. Make them look the way your class needs, then present them in one click.</p>
        <div class="hero__cta">
          <RouterLink to="/tools/prompt-cards" class="btn btn-primary">Try prompt cards</RouterLink>
          <RouterLink to="/tools" class="btn">All tools</RouterLink>
        </div>
      </div>
      <div class="hero__art" aria-hidden="true">
        <div class="hcard hcard--1">Who?</div>
        <div class="hcard hcard--2">Where?</div>
        <div class="hcard hcard--3 face">a nervous chef<br /><small>…at a wedding</small></div>
      </div>
    </div>
  </section>

  <section class="container section">
    <div class="section__head">
      <h2>Teacher tools</h2>
      <RouterLink to="/tools">See all →</RouterLink>
    </div>
    <ul class="tool-grid">
      <li v-for="t in tools ?? []" :key="t.slug" class="tool" :class="{ soon: t.status !== 'live' }">
        <span class="tool__icon" aria-hidden="true">{{ t.icon }}</span>
        <h3>
          <RouterLink v-if="t.route" :to="t.route">{{ t.name }}</RouterLink>
          <template v-else>{{ t.name }}</template>
        </h3>
        <p>{{ t.summary }}</p>
        <span v-if="t.status !== 'live'" class="pill">Coming soon</span>
      </li>
    </ul>
  </section>

  <section class="container section">
    <div class="section__head">
      <h2>From the blog</h2>
      <RouterLink to="/blog">All posts →</RouterLink>
    </div>
    <div class="post-grid">
      <PostCard v-for="p in posts ?? []" :key="p.id" :post="p" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  background: radial-gradient(circle at 85% 25%, color-mix(in srgb, var(--brand-sky) 18%, transparent) 0, transparent 45%),
    radial-gradient(circle at 8% 95%, color-mix(in srgb, var(--brand-magenta) 14%, transparent) 0, transparent 40%);
  border-bottom: 1px solid var(--line);
}
.hero__inner {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 2rem;
  align-items: center;
  padding-block: 4rem;
}
@media (max-width: 820px) {
  .hero__inner {
    grid-template-columns: 1fr;
    padding-block: 2.5rem;
  }
}
.hero h1 {
  font-size: clamp(2rem, 5vw, 3.2rem);
  margin: 0.4rem 0 1rem;
}
.hero__lead {
  font-size: 1.1rem;
  color: var(--muted);
  max-width: 36rem;
}
.hero__cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.hero__art {
  position: relative;
  height: 300px;
}
.hcard {
  position: absolute;
  width: 150px;
  aspect-ratio: 5 / 7;
  border-radius: 18px;
  display: grid;
  place-items: center;
  text-align: center;
  font-weight: 700;
  font-size: 1.3rem;
  color: #fff;
  box-shadow: 0 18px 40px -20px rgb(0 0 0 / 0.5);
  background-image: radial-gradient(rgb(255 255 255 / 0.2) 2px, transparent 2.6px);
  background-size: 16px 16px;
}
.hcard--1 {
  background-color: var(--brand-magenta);
  left: 6%;
  top: 30px;
  transform: rotate(-10deg);
}
.hcard--2 {
  background-color: var(--brand-sky);
  left: 30%;
  top: 20px;
  transform: rotate(3deg);
}
.hcard--3 {
  left: 54%;
  top: 50px;
  transform: rotate(12deg);
}
.face {
  background: #fff;
  color: var(--brand-navy);
  border: 3px solid var(--brand-navy);
  padding: 1rem;
  font-size: 1.05rem;
  line-height: 1.3;
}
.face small {
  color: var(--muted);
  font-weight: 500;
}
.section {
  padding-block: 3rem 0;
}
.section:last-child {
  padding-bottom: 4rem;
}
.section__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 1rem;
}
.section__head h2 {
  margin: 0;
}
.tool-grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr));
  gap: 1rem;
}
.tool {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 1.25rem;
}
.tool.soon {
  opacity: 0.7;
}
.tool__icon {
  font-size: 2rem;
}
.tool h3 {
  margin: 0.4rem 0;
  font-size: 1.1rem;
}
.tool h3 a {
  color: var(--ink);
  text-decoration: none;
}
.tool h3 a::after {
  content: '';
  position: absolute;
  inset: 0;
}
.tool p {
  margin: 0 0 0.5rem;
  color: var(--muted);
  font-size: 0.92rem;
}
.post-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 1rem;
}
</style>
