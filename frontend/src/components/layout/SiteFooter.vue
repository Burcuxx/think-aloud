<script setup lang="ts">
import BrandLogo from '@/components/brand/BrandLogo.vue'
</script>

<template>
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <BrandLogo :size="36" tagline inverse />
      <nav aria-label="Footer">
        <RouterLink to="/tools">Teacher tools</RouterLink>
        <RouterLink to="/blog">Blog</RouterLink>
        <RouterLink to="/about">About us</RouterLink>
      </nav>
      <p class="site-footer__legal">© {{ new Date().getFullYear() }} Think Aloud. The Think Aloud name and logo are trademarks of their owner.</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  background: var(--brand-navy);
  color: #dfe3ff;
  padding-block: 2rem 1.5rem;
  font-size: 0.9rem;
}
.site-footer::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 4px;
  background: var(--brand-gradient);
}
.site-footer__inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}
a {
  color: #fff;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
.site-footer__legal {
  flex-basis: 100%;
  margin: 0;
  font-size: 0.75rem;
  opacity: 0.7;
}
</style>
