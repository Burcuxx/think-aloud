<script setup lang="ts">
import type { TextRun } from '@/types/content'

defineProps<{ runs: TextRun[] }>()
</script>

<template>
  <template v-for="(r, i) in runs" :key="i">
    <strong v-if="r.bold && !r.italic">{{ r.text }}</strong>
    <em v-else-if="r.italic && !r.bold">{{ r.text }}</em>
    <strong v-else-if="r.bold && r.italic"><em>{{ r.text }}</em></strong>
    <template v-else>{{ r.text }}</template>
  </template>
</template>
