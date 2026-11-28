<script setup lang="ts">
import { useRoute } from 'vue-router'
import AccessibilityMenu from './components/layout/AccessibilityMenu.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
import SiteHeader from './components/layout/SiteHeader.vue'

const route = useRoute()

function skipToMain() {
  document.getElementById('main')?.focus()
}
</script>

<template>
  <!-- Full-height column: main takes the free space, so the footer stays at the bottom on short pages. -->
  <div class="flex min-h-dvh flex-col">
    <a href="#main" class="skip-link" @click.prevent="skipToMain">Skip to main content</a>
    <SiteHeader />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <RouterView />
    </main>
    <SiteFooter v-if="!route.meta.immersive" />
  </div>
  <!-- Outside #app's layout so page filters (greyscale, invert) never affect the menu. -->
  <Teleport to="body"><AccessibilityMenu /></Teleport>
</template>
