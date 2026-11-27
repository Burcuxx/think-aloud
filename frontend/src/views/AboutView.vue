<script setup lang="ts">
import { contentApi } from '@/api/content'
import MarkdownText from '@/components/content/MarkdownText.vue'
import { useAsync } from '@/composables/useAsync'

const { data: about, loading, error } = useAsync(() => contentApi.getAbout())
</script>

<template>
  <div class="container page about">
    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="error" class="muted">{{ error }}</p>
    <template v-else-if="about">
      <p class="eyebrow">About us</p>
      <h1>{{ about.title }}</h1>
      <p class="intro">{{ about.intro }}</p>
      <MarkdownText :source="about.body" />
      <h2 v-if="about.team.length">The team</h2>
      <ul class="team">
        <li v-for="m in about.team" :key="m.name" class="member">
          <img v-if="m.avatar" :src="m.avatar" :alt="m.name" />
          <span v-else class="avatar" aria-hidden="true">{{ m.name.charAt(0) }}</span>
          <div>
            <strong>{{ m.name }}</strong>
            <span class="role">{{ m.role }}</span>
            <p>{{ m.bio }}</p>
          </div>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.about {
  max-width: 760px;
}
.intro {
  font-size: 1.2rem;
  color: var(--muted);
}
.team {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 1rem;
}
.member {
  display: flex;
  gap: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 1rem;
}
.member img,
.avatar {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  flex-shrink: 0;
  object-fit: cover;
}
.avatar {
  display: grid;
  place-items: center;
  background: var(--brand);
  color: #fff;
  font-weight: 700;
  font-size: 1.3rem;
}
.role {
  display: block;
  font-size: 0.85rem;
  color: var(--muted);
}
.member p {
  margin: 0.4rem 0 0;
}
</style>
