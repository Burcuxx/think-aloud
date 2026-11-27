<script setup lang="ts">
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { computed } from 'vue'

const props = defineProps<{ source: string }>()
// Sanitised, so content from the CMS can never inject scripts into the site.
const html = computed(() => DOMPurify.sanitize(marked.parse(props.source, { async: false })))
</script>

<template>
  <div class="markdown" v-html="html" />
</template>

<style scoped>
.markdown {
  font-size: 1.05rem;
  line-height: 1.7;
}
.markdown :deep(h2) {
  margin-top: 2rem;
  font-size: 1.4rem;
}
.markdown :deep(blockquote) {
  margin: 1.5rem 0;
  padding: 0.5rem 1.25rem;
  border-left: 4px solid var(--sun);
  background: var(--surface);
  border-radius: 0 8px 8px 0;
}
.markdown :deep(img) {
  border-radius: 12px;
}
</style>
