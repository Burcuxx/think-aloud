<script setup lang="ts">
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { computed } from 'vue'

const props = defineProps<{ source: string }>()
// Sanitised, so content from the CMS can never inject scripts into the site.
const html = computed(() => DOMPurify.sanitize(marked.parse(props.source, { async: false })))
</script>

<template>
  <div
    class="text-[1.05rem] leading-[1.7] [&_blockquote]:my-6 [&_blockquote]:rounded-r-lg [&_blockquote]:border-l-4 [&_blockquote]:border-magenta [&_blockquote]:bg-surface [&_blockquote]:px-5 [&_blockquote]:py-2 [&_h2]:mt-8 [&_h2]:text-[1.4rem] [&_img]:rounded-xl [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
    v-html="html"
  />
</template>
