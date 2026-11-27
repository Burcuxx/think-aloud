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
  <article class="card-editor" :style="{ '--swatch': card.color || defaultColor }">
    <header class="card-editor__head">
      <span class="card-editor__num">{{ index + 1 }}</span>
      <div class="card-editor__tools">
        <button type="button" class="mini" :disabled="index === 0" aria-label="Move card up" @click="emit('move', -1)">↑</button>
        <button type="button" class="mini" :disabled="index === total - 1" aria-label="Move card down" @click="emit('move', 1)">↓</button>
        <button type="button" class="mini" aria-label="Duplicate card" title="Duplicate" @click="emit('duplicate')">⧉</button>
        <button type="button" class="mini" :aria-pressed="showExtras" title="Colour & teacher note" @click="showExtras = !showExtras">⋯</button>
        <button type="button" class="mini mini--danger" aria-label="Delete card" @click="emit('remove')">✕</button>
      </div>
    </header>

    <div v-for="(block, i) in card.blocks" :key="block.id" class="block">
      <div class="block__side">
        <span class="block__icon" :title="blockLabel(block)">{{ ICONS[block.type] }}</span>
        <button v-if="card.blocks.length > 1" type="button" class="mini" :aria-label="`Move ${blockLabel(block)} up`" :disabled="i === 0" @click="moveBlock(i, -1)">↑</button>
        <button v-if="card.blocks.length > 1" type="button" class="mini" :aria-label="`Move ${blockLabel(block)} down`" :disabled="i === card.blocks.length - 1" @click="moveBlock(i, 1)">↓</button>
      </div>

      <div class="block__body">
        <textarea
          v-if="block.type === 'text'"
          v-model="block.text"
          rows="2"
          placeholder="Type a prompt, word or question…"
          :aria-label="`Card ${index + 1} text`"
        />

        <template v-else-if="block.type === 'image'">
          <div class="media-row">
            <img v-if="block.src" :src="block.src" :alt="block.alt" class="thumb" />
            <label class="btn btn-small">
              Upload<input type="file" accept="image/*" hidden @change="onImageFile(block, $event)" />
            </label>
            <input
              :value="isDataUrl(block.src) ? '' : block.src"
              type="url"
              placeholder="…or paste an image link"
              @input="block.src = ($event.target as HTMLInputElement).value"
            />
          </div>
          <input v-model="block.alt" type="text" placeholder="Describe the image (for screen readers)" />
        </template>

        <template v-else-if="block.type === 'audio'">
          <div class="media-row">
            <button type="button" class="btn btn-small" :class="{ recording: recordingId === block.id }" @click="toggleRecording(block)">
              {{ recordingId === block.id ? '■ Stop' : '● Record' }}
            </button>
            <label class="btn btn-small">
              Upload<input type="file" accept="audio/*" hidden @change="onAudioFile(block, $event)" />
            </label>
            <input
              :value="isDataUrl(block.src) ? '' : block.src"
              type="url"
              placeholder="…or paste an audio link"
              @input="block.src = ($event.target as HTMLInputElement).value"
            />
          </div>
          <div class="media-row">
            <input v-model="block.label" type="text" placeholder="Label, e.g. “Listen and repeat”" />
            <audio v-if="block.src" :src="block.src" controls preload="none" />
          </div>
        </template>

        <template v-else-if="block.type === 'video'">
          <input v-model="block.src" type="url" placeholder="YouTube, Vimeo or video file link" />
          <small v-if="block.src && !toVideoEmbed(block.src)" class="warn">That doesn't look like a valid link.</small>
        </template>
      </div>

      <button type="button" class="mini mini--danger block__remove" :aria-label="`Remove ${blockLabel(block)}`" @click="removeBlock(i)">✕</button>
    </div>

    <div class="card-editor__add">
      <span>Add:</span>
      <button v-for="b in BLOCK_BUTTONS" :key="b.type" type="button" class="chip-btn" @click="addBlock(b.type)">+ {{ b.label }}</button>
    </div>

    <div v-if="showExtras" class="card-editor__extras">
      <label class="inline-field">
        Card colour
        <input type="color" :value="card.color || defaultColor" @input="card.color = ($event.target as HTMLInputElement).value" />
        <button v-if="card.color" type="button" class="link-btn" @click="card.color = undefined">use deck colour</button>
      </label>
      <label class="stacked-field">
        Teacher note
        <input v-model="card.note" type="text" placeholder="Hint, follow-up question, target language…" />
      </label>
    </div>

    <p v-if="error" class="warn" role="alert">{{ error }}</p>
  </article>
</template>

<style scoped>
.card-editor {
  background: var(--surface);
  border: 1px solid var(--line);
  border-left: 6px solid var(--swatch);
  border-radius: 12px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.card-editor__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-editor__num {
  font-weight: 700;
  color: var(--muted);
  font-size: 0.85rem;
}
.card-editor__tools {
  display: flex;
  gap: 0.25rem;
}
.block {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.5rem;
  align-items: start;
}
.block__side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
}
.block__icon {
  width: 1.9rem;
  height: 1.9rem;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 0.8rem;
  font-weight: 700;
}
.block__body {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}
.media-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
}
.media-row input {
  flex: 1 1 10rem;
}
.media-row audio {
  height: 2rem;
  max-width: 100%;
}
.thumb {
  width: 3.2rem;
  height: 3.2rem;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--line);
}
.recording {
  background: #dc2626;
  border-color: #dc2626;
  color: #fff;
}
.card-editor__add {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--muted);
}
.card-editor__extras {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px dashed var(--line);
}
.warn {
  color: #b91c1c;
  font-size: 0.8rem;
  margin: 0;
}
</style>
