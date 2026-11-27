<script setup lang="ts">
import type { RichText } from '@/types/content'
import TextRuns from './TextRuns.vue'

defineProps<{ nodes: RichText }>()
</script>

<template>
  <div class="rich-text">
    <template v-for="(node, i) in nodes" :key="i">
      <p v-if="node.type === 'paragraph'"><TextRuns :runs="node.children" /></p>
      <h2 v-else-if="node.type === 'heading' && node.level === 2"><TextRuns :runs="node.children" /></h2>
      <h3 v-else-if="node.type === 'heading'"><TextRuns :runs="node.children" /></h3>
      <blockquote v-else-if="node.type === 'quote'"><TextRuns :runs="node.children" /></blockquote>
      <component :is="node.format === 'ordered' ? 'ol' : 'ul'" v-else-if="node.type === 'list'">
        <li v-for="(item, j) in node.items" :key="j"><TextRuns :runs="item" /></li>
      </component>
    </template>
  </div>
</template>

<style scoped>
.rich-text {
  font-size: 1.05rem;
  line-height: 1.7;
}
.rich-text h2 {
  margin-top: 2rem;
  font-size: 1.4rem;
}
blockquote {
  margin: 1.5rem 0;
  padding: 0.5rem 1.25rem;
  border-left: 4px solid var(--sun);
  background: var(--surface);
  border-radius: 0 8px 8px 0;
}
</style>
