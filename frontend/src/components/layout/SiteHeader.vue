<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BrandLogo from '@/components/brand/BrandLogo.vue'

const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))

const links = [
  { to: '/tools', label: 'Teacher tools' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About us' },
]
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-line bg-page/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
    <div class="container-site flex h-header items-center justify-between gap-4">
      <RouterLink to="/" class="flex items-center no-underline" aria-label="Think Aloud home"><BrandLogo :size="44" /></RouterLink>
      <button
        type="button"
        class="grid size-10 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-lg md:hidden"
        :aria-expanded="open"
        aria-controls="site-nav"
        @click="open = !open"
      >
        <span class="sr-only">Menu</span>☰
      </button>
      <nav
        id="site-nav"
        class="absolute inset-x-0 top-full flex-col border-b border-line bg-surface px-safe pt-2 pb-4 md:static md:flex md:flex-row md:items-center md:gap-5 md:border-0 md:bg-transparent md:p-0"
        :class="open ? 'flex' : 'hidden'"
      >
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="border-b border-line py-3 font-medium text-ink no-underline md:border-0 md:py-0 [&.router-link-active]:text-navy"
        >
          {{ l.label }}
        </RouterLink>
        <RouterLink to="/tools/prompt-cards" class="btn btn-primary btn-sm mt-3 md:mt-0">My decks</RouterLink>
      </nav>
    </div>
    <div class="absolute inset-x-0 -bottom-px h-[3px] bg-linear-to-r from-sky to-magenta" aria-hidden="true" />
  </header>
</template>
