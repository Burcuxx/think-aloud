<script setup lang="ts">
import { useRoute } from 'vue-router'
import AccessibilityMenu from './components/layout/AccessibilityMenu.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
import SiteHeader from './components/layout/SiteHeader.vue'

const route = useRoute()
</script>

<template>
  <!-- Full-height column: main takes the free space, so the footer stays at the bottom on short pages. -->
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />
    <main class="flex-1">
      <RouterView />
    </main>
    <SiteFooter v-if="!route.meta.immersive" />
  </div>
  <!-- Outside #app's layout so page filters (greyscale, invert) never affect the menu. -->
  <Teleport to="body"><AccessibilityMenu /></Teleport>
</template>
