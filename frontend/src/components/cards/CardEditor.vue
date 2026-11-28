<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { AudioBlock, BlockType, CardBlock, ImageBlock, PromptCard } from '@/types/deck'
import { createBlock } from '@/utils/deck'
import { fileToDataUrl, imageFileToDataUrl, toVideoEmbed } from '@/utils/media'

const props = defineProps<{ card: PromptCard; index: number; total: number; defaultColor: string }>()
const emit = defineEmits<{ remove: []; duplicate: []; move: [delta: number] }>()

const error = ref<string | null>(null)
const showExtras = ref(Boolean(props.card.note || props.card.color))

const BLOCK_BUTTONS: { type: BlockType; label: string }[] = [
  { type: 'text', label: 'Text' },
  { type: 'image', label: 'Image' },
  { type: 'audio', label: 'Audio' },
  { type: 'video', label: 'Video' },
]
const ICONS: Record<BlockType, string> = { text: 'Aa', image: '🖼', audio: '🔊', video: '🎬' }

function addBlock(type: BlockType) {
  props.card.blocks.push(createBlock(type))
}
function removeBlock(i: number) {
  props.card.blocks.splice(i, 1)
}
function moveBlock(i: number, delta: number) {
  const j = i + delta
  if (j < 0 || j >= props.card.blocks.length) return
  const [b] = props.card.blocks.splice(i, 1)
  props.card.blocks.splice(j, 0, b!)
}

const MAX_AUDIO_BYTES = 2 * 1024 * 1024

async function onImageFile(block: ImageBlock, e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  error.value = null
  try {
    block.src = await imageFileToDataUrl(file)
    if (!block.alt) block.alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
  } catch {
    error.value = 'Could not read that image.'
  }
}

async function onAudioFile(block: AudioBlock, e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  error.value = null
  if (file.size > MAX_AUDIO_BYTES) {
    error.value = 'Audio files over 2 MB are too big for browser storage. Use a shorter clip or paste a link.'
    return
  }
  block.src = await fileToDataUrl(file)
  if (!block.label) block.label = file.name.replace(/\.[^.]+$/, '')
}

// Record audio straight from the microphone (e.g. a model pronunciation).
const recordingId = ref<string | null>(null)
let recorder: MediaRecorder | null = null

async function toggleRecording(block: AudioBlock) {
  if (recorder && recordingId.value === block.id) {
    recorder.stop()
    return
  }
  error.value = null
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const chunks: Blob[] = []
    recorder = new MediaRecorder(stream)
    recorder.ondataavailable = (ev) => chunks.push(ev.data)
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop())
      const blob = new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' })
      block.src = await fileToDataUrl(new File([blob], 'recording'))
      if (!block.label) block.label = 'Listen'
      recordingId.value = null
      recorder = null
    }
    recorder.start()
    recordingId.value = block.id
  } catch {
    error.value = 'Microphone not available. Check your browser permissions.'
  }
}
onBeforeUnmount(() => recorder?.stop())

const isDataUrl = (src: string) => src.startsWith('data:')
const blockLabel = (b: CardBlock) => BLOCK_BUTTONS.find((x) => x.type === b.type)!.label
</script>

<template>
  <article
    class="flex flex-col gap-2.5 rounded-xl border border-l-6 border-line border-l-(--swatch) bg-surface p-3"
    :style="{ '--swatch': card.color || defaultColor }"
  >
    <header class="flex items-center justify-between">
      <span class="text-sm font-bold text-muted">{{ index + 1 }}</span>
      <div class="flex gap-1">
        <button type="button" class="icon-btn-sm" :disabled="index === 0" aria-label="Move card up" @click="emit('move', -1)">↑</button>
        <button type="button" class="icon-btn-sm" :disabled="index === total - 1" aria-label="Move card down" @click="emit('move', 1)">↓</button>
        <button type="button" class="icon-btn-sm" aria-label="Duplicate card" title="Duplicate" @click="emit('duplicate')">⧉</button>
        <button type="button" class="icon-btn-sm" :aria-pressed="showExtras" title="Colour & teacher note" aria-label="Card colour and teacher note" @click="showExtras = !showExtras">⋯</button>
        <button type="button" class="icon-btn-sm hover:border-danger-soft hover:text-danger" aria-label="Delete card" @click="emit('remove')">✕</button>
      </div>
    </header>

    <div v-for="(block, i) in card.blocks" :key="block.id" class="grid grid-cols-[auto_1fr_auto] items-start gap-2">
      <div class="flex flex-col items-center gap-0.5">
        <span class="grid size-8 place-items-center rounded-lg bg-surface-2 text-xs font-bold" :title="blockLabel(block)">{{ ICONS[block.type] }}</span>
        <button
          v-if="card.blocks.length > 1"
          type="button"
          class="icon-btn-sm"
          :aria-label="`Move ${blockLabel(block)} up`"
          :disabled="i === 0"
          @click="moveBlock(i, -1)"
        >
          ↑
        </button>
        <button
          v-if="card.blocks.length > 1"
          type="button"
          class="icon-btn-sm"
          :aria-label="`Move ${blockLabel(block)} down`"
          :disabled="i === card.blocks.length - 1"
          @click="moveBlock(i, 1)"
        >
          ↓
        </button>
      </div>

      <div class="flex min-w-0 flex-col gap-1.5">
        <textarea
          v-if="block.type === 'text'"
          v-model="block.text"
          rows="2"
          placeholder="Type a prompt, word or question…"
          :aria-label="`Card ${index + 1} text`"
        />

        <template v-else-if="block.type === 'image'">
          <div class="flex flex-wrap items-center gap-1.5">
            <img v-if="block.src" :src="block.src" :alt="block.alt" class="size-13 rounded-md border border-line object-cover" />
            <label class="btn btn-sm">
              Upload<input type="file" accept="image/*" hidden @change="onImageFile(block, $event)" />
            </label>
            <input
              :value="isDataUrl(block.src) ? '' : block.src"
              type="url"
              class="flex-[1_1_10rem]"
              placeholder="…or paste an image link"
              @input="block.src = ($event.target as HTMLInputElement).value"
            />
          </div>
          <input v-model="block.alt" type="text" placeholder="Describe the image (for screen readers)" />
        </template>

        <template v-else-if="block.type === 'audio'">
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              class="btn btn-sm"
              :class="{ 'border-red-600 bg-red-600 text-white': recordingId === block.id }"
              @click="toggleRecording(block)"
            >
              {{ recordingId === block.id ? '■ Stop' : '● Record' }}
            </button>
            <label class="btn btn-sm">
              Upload<input type="file" accept="audio/*" hidden @change="onAudioFile(block, $event)" />
            </label>
            <input
              :value="isDataUrl(block.src) ? '' : block.src"
              type="url"
              class="flex-[1_1_10rem]"
              placeholder="…or paste an audio link"
              @input="block.src = ($event.target as HTMLInputElement).value"
            />
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <input v-model="block.label" type="text" class="flex-[1_1_10rem]" placeholder="Label, e.g. “Listen and repeat”" />
            <audio v-if="block.src" :src="block.src" controls preload="none" class="h-8 max-w-full" />
          </div>
        </template>

        <template v-else-if="block.type === 'video'">
          <input v-model="block.src" type="url" placeholder="YouTube, Vimeo or video file link" />
          <small v-if="block.src && !toVideoEmbed(block.src)" class="text-xs text-danger">That doesn't look like a valid link.</small>
        </template>
      </div>

      <button
        type="button"
        class="icon-btn-sm hover:border-danger-soft hover:text-danger"
        :aria-label="`Remove ${blockLabel(block)}`"
        @click="removeBlock(i)"
      >
        ✕
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-1.5 text-xs text-muted">
      <span>Add:</span>
      <button v-for="b in BLOCK_BUTTONS" :key="b.type" type="button" class="chip-btn" @click="addBlock(b.type)">+ {{ b.label }}</button>
    </div>

    <div v-if="showExtras" class="flex flex-col gap-2 border-t border-dashed border-line pt-2">
      <label class="field-inline">
        Card colour
        <input type="color" :value="card.color || defaultColor" @input="card.color = ($event.target as HTMLInputElement).value" />
        <button v-if="card.color" type="button" class="link-btn" @click="card.color = undefined">use deck colour</button>
      </label>
      <label class="field">
        Teacher note
        <input v-model="card.note" type="text" placeholder="Hint, follow-up question, target language…" />
      </label>
    </div>

    <p v-if="error" class="m-0 text-xs text-danger" role="alert">{{ error }}</p>
  </article>
</template>
