<script setup lang="ts">
import { useRoute } from 'vue-router'
import SiteFooter from './components/layout/SiteFooter.vue'
import SiteHeader from './components/layout/SiteHeader.vue'

const route = useRoute()
</script>

<template>
  <SiteHeader />
  <RouterView />
  <SiteFooter v-if="!route.meta.immersive" />
</template>
