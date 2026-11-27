<script setup lang="ts">
import { computed } from 'vue'
import type { PromptCard } from '@/types/deck'
import { toVideoEmbed, type VideoEmbed } from '@/utils/media'

const props = defineProps<{ card: PromptCard; showNote?: boolean }>()

const hasMedia = computed(() => props.card.blocks.some((b) => b.type !== 'text' && b.src))
const embeds = computed(() => {
  const map: Record<string, VideoEmbed> = {}
  for (const b of props.card.blocks) if (b.type === 'video') map[b.id] = toVideoEmbed(b.src)
  return map
})
const visibleBlocks = computed(() => props.card.blocks.filter((b) => (b.type === 'text' ? b.text.trim() : b.src.trim())))
</script>

<template>
  <div class="card-face" :class="{ 'has-media': hasMedia }" :style="card.color ? { '--face-bg': card.color } : undefined">
    <template v-for="block in visibleBlocks" :key="block.id">
      <p v-if="block.type === 'text'" class="block-text">{{ block.text }}</p>
      <img v-else-if="block.type === 'image'" class="block-image" :src="block.src" :alt="block.alt" draggable="false" />
      <div v-else-if="block.type === 'audio'" class="block-audio" @click.stop @keydown.stop>
        <span v-if="block.label" class="block-audio__label">🔊 {{ block.label }}</span>
        <audio :src="block.src" controls preload="none" />
      </div>
      <div v-else-if="block.type === 'video'" class="block-video" @click.stop @keydown.stop>
        <iframe
          v-if="embeds[block.id]?.kind === 'iframe'"
          :src="embeds[block.id]!.src"
          title="Video prompt"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
        />
        <video v-else-if="embeds[block.id]?.kind === 'file'" :src="embeds[block.id]!.src" controls preload="metadata" />
      </div>
    </template>
    <p v-if="showNote && card.note" class="block-note">{{ card.note }}</p>
  </div>
</template>

<style scoped>
.card-face {
  container-type: inline-size;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 0.75rem;
  padding: 9% 8%;
  background: var(--face-bg);
  color: var(--face-text);
  font-family: var(--card-font);
  text-align: var(--card-align);
  overflow-y: auto;
}
.block-text {
  margin: 0;
  font-size: min(calc(var(--card-fs) * 1rem), calc(var(--card-fs) * 6cqw));
  font-weight: var(--card-fw);
  line-height: 1.25;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.has-media .block-text {
  font-size: min(calc(var(--card-fs) * 0.7rem), calc(var(--card-fs) * 4.4cqw));
}
.block-image {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  object-fit: contain;
  border-radius: calc(var(--card-radius) * 0.5);
}
.block-audio {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  align-items: center;
}
.block-audio audio {
  width: 100%;
  max-width: 320px;
}
.block-audio__label {
  font-size: 0.95rem;
}
.block-video {
  width: 100%;
  aspect-ratio: 16 / 9;
  flex-shrink: 0;
}
.block-video iframe,
.block-video video {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: calc(var(--card-radius) * 0.5);
  background: #000;
}
.block-note {
  margin: 0;
  font-size: 0.8rem;
  opacity: 0.7;
  font-style: italic;
  border-top: 1px dashed currentColor;
  padding-top: 0.5rem;
}
</style>
