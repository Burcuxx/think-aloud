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
  <div
    class="@container flex h-full flex-col items-stretch justify-center gap-3 overflow-y-auto bg-(--face-bg) px-[8%] py-[9%] [text-align:var(--card-align)] font-(family-name:--card-font) text-(--face-text)"
    :style="card.color ? { '--face-bg': card.color } : undefined"
  >
    <template v-for="block in visibleBlocks" :key="block.id">
      <!-- Text scales with the card width (cqw) so small cards still fit. -->
      <p
        v-if="block.type === 'text'"
        class="m-0 leading-tight font-(--card-fw) wrap-anywhere whitespace-pre-line"
        :class="
          hasMedia
            ? 'text-[length:min(calc(var(--card-fs)*0.7rem),calc(var(--card-fs)*4.4cqw))]'
            : 'text-[length:min(calc(var(--card-fs)*1rem),calc(var(--card-fs)*6cqw))]'
        "
      >
        {{ block.text }}
      </p>
      <img
        v-else-if="block.type === 'image'"
        class="min-h-0 w-full flex-auto rounded-[calc(var(--card-radius)*0.5)] object-contain"
        :src="block.src"
        :alt="block.alt"
        draggable="false"
      />
      <div v-else-if="block.type === 'audio'" class="flex flex-col items-center gap-1.5" @click.stop @keydown.stop>
        <span v-if="block.label" class="text-[0.95rem]">🔊 {{ block.label }}</span>
        <audio :src="block.src" controls preload="none" class="w-full max-w-80" />
      </div>
      <div v-else-if="block.type === 'video'" class="aspect-video w-full shrink-0" @click.stop @keydown.stop>
        <iframe
          v-if="embeds[block.id]?.kind === 'iframe'"
          :src="embeds[block.id]!.src"
          title="Video prompt"
          class="size-full rounded-[calc(var(--card-radius)*0.5)] border-0 bg-black"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
        />
        <video
          v-else-if="embeds[block.id]?.kind === 'file'"
          :src="embeds[block.id]!.src"
          class="size-full rounded-[calc(var(--card-radius)*0.5)] bg-black"
          controls
          preload="metadata"
        />
      </div>
    </template>
    <p v-if="showNote && card.note" class="m-0 border-t border-dashed border-current pt-2 text-xs italic opacity-70">{{ card.note }}</p>
  </div>
</template>
