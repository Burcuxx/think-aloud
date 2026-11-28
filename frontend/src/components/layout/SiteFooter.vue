<script setup lang="ts">
import BrandLogo from '@/components/brand/BrandLogo.vue'
</script>

<template>
  <footer class="relative bg-navy pt-8 pb-page-end text-sm text-indigo-100">
    <div class="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-sky to-magenta" aria-hidden="true" />
    <div class="container-site flex flex-wrap items-center justify-between gap-5">
      <BrandLogo :size="36" tagline inverse />
      <nav aria-label="Footer" class="flex flex-wrap gap-5">
        <RouterLink to="/tools" class="inline-block py-1 text-white no-underline hover:underline focus-visible:outline-white">Teacher tools</RouterLink>
        <RouterLink to="/blog" class="inline-block py-1 text-white no-underline hover:underline focus-visible:outline-white">Blog</RouterLink>
        <RouterLink to="/about" class="inline-block py-1 text-white no-underline hover:underline focus-visible:outline-white">About us</RouterLink>
      </nav>
      <p class="m-0 basis-full text-xs opacity-70">
        © {{ new Date().getFullYear() }} Think Aloud. The Think Aloud name and logo are trademarks of their owner.
      </p>
    </div>
  </footer>
</template>
