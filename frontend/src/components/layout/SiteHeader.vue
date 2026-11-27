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
  <header class="site-header">
    <div class="container site-header__inner">
      <RouterLink to="/" class="logo" aria-label="Think Aloud home"><BrandLogo :size="44" /></RouterLink>
      <button type="button" class="menu-btn" :aria-expanded="open" aria-controls="site-nav" @click="open = !open">
        <span class="sr-only">Menu</span>☰
      </button>
      <nav id="site-nav" class="nav" :class="{ open }">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="nav__link">{{ l.label }}</RouterLink>
        <RouterLink to="/tools/prompt-cards" class="btn btn-primary btn-small">My decks</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--header-h);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.site-header::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 3px;
  background: var(--brand-gradient);
}
.site-header__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
}
.logo :deep(.brand__name) {
  font-size: 1.05rem;
}
.nav {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}
.nav__link {
  color: var(--ink);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.95rem;
}
.nav__link.router-link-active {
  color: var(--brand);
}
.menu-btn {
  display: none;
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 8px;
  font-size: 1.1rem;
  width: 2.4rem;
  height: 2.4rem;
  cursor: pointer;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
@media (max-width: 720px) {
  .menu-btn {
    display: block;
  }
  .nav {
    position: absolute;
    top: var(--header-h);
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    background: var(--surface);
    border-bottom: 1px solid var(--line);
    padding: 0.5rem 16px 1rem;
    display: none;
  }
  .nav.open {
    display: flex;
  }
  .nav__link {
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--line);
  }
  .nav .btn {
    margin-top: 0.75rem;
  }
}
</style>
