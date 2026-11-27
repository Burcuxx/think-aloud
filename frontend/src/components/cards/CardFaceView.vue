<script setup lang="ts">
import type { Face } from '@/composables/useStackPlayer'
import type { BackPattern, Stack } from '@/types/deck'
import CardBack from './CardBack.vue'
import CardContent from './CardContent.vue'
import EndFace from './EndFace.vue'

defineProps<{ face: Face; stack: Stack; pattern: BackPattern; showNote?: boolean; remaining?: number }>()
</script>

<template>
  <CardBack v-if="face === null" :label="stack.backLabel" :name="stack.name" :color="stack.color" :pattern="pattern" :remaining="remaining" />
  <EndFace v-else-if="face === 'end'" />
  <CardContent v-else :card="face" :show-note="showNote" />
</template>
