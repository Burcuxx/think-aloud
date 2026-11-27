<script setup lang="ts">
import type { BackPattern, CardShape, DeckTheme } from '@/types/deck'
import { THEME_PRESETS } from '@/utils/deck'
import { ensureFontLoaded, fontStack, FONTS } from '@/utils/fonts'
import { PATTERN_LABELS } from '@/utils/theme'

const props = defineProps<{ theme: DeckTheme }>()

// Load every font option once so the picker can preview them.
FONTS.forEach((f) => ensureFontLoaded(f.key))

function applyPreset(theme: Partial<DeckTheme>) {
  Object.assign(props.theme, theme)
}

type ColorKey = 'faceBg' | 'faceText' | 'backBg' | 'backText' | 'pageBg' | 'accent'
const COLORS: { key: ColorKey; label: string }[] = [
  { key: 'faceBg', label: 'Card front' },
  { key: 'faceText', label: 'Front text' },
  { key: 'backBg', label: 'Card back' },
  { key: 'backText', label: 'Back text' },
  { key: 'pageBg', label: 'Background' },
  { key: 'accent', label: 'Accent' },
]
const SHAPES: { key: CardShape; label: string }[] = [
  { key: 'portrait', label: 'Portrait' },
  { key: 'square', label: 'Square' },
  { key: 'landscape', label: 'Landscape' },
]
const PATTERNS = Object.keys(PATTERN_LABELS) as BackPattern[]
</script>

<template>
  <div class="flex flex-col gap-4">
    <fieldset>
      <legend>Presets</legend>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
        <button
          v-for="p in THEME_PRESETS"
          :key="p.name"
          type="button"
          class="flex cursor-pointer items-center gap-2 rounded-control border border-black/10 p-2 text-left text-sm"
          :style="{ background: p.theme.backBg, color: p.theme.backText, fontFamily: p.theme.font ? fontStack(p.theme.font) : undefined }"
          @click="applyPreset(p.theme)"
        >
          <span class="grid size-7 shrink-0 place-items-center rounded-md text-xs" :style="{ background: p.theme.faceBg, color: p.theme.faceText }">Aa</span>
          {{ p.name }}
        </button>
      </div>
    </fieldset>

    <fieldset>
      <legend>Text</legend>
      <label class="field">
        Font
        <select v-model="theme.font" :style="{ fontFamily: fontStack(theme.font) }">
          <option v-for="f in FONTS" :key="f.key" :value="f.key" :style="{ fontFamily: f.stack }">{{ f.label }} — {{ f.hint }}</option>
        </select>
      </label>
      <label class="field">
        <span class="flex justify-between">Size <output class="font-normal text-muted tabular-nums">{{ theme.fontSize.toFixed(1) }}×</output></span>
        <input v-model.number="theme.fontSize" type="range" min="0.8" max="4" step="0.1" />
      </label>
      <div class="flex flex-wrap gap-3">
        <div class="segmented" role="group" aria-label="Font weight">
          <button
            v-for="w in [400, 600, 700] as const"
            :key="w"
            type="button"
            :aria-pressed="theme.fontWeight === w"
            :style="{ fontWeight: w }"
            @click="theme.fontWeight = w"
          >
            {{ w === 400 ? 'Regular' : w === 600 ? 'Semi' : 'Bold' }}
          </button>
        </div>
        <div class="segmented" role="group" aria-label="Text alignment">
          <button type="button" :aria-pressed="theme.textAlign === 'left'" @click="theme.textAlign = 'left'">Left</button>
          <button type="button" :aria-pressed="theme.textAlign === 'center'" @click="theme.textAlign = 'center'">Centre</button>
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend>Colours</legend>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
        <label v-for="c in COLORS" :key="c.key" class="flex cursor-pointer items-center gap-2 text-sm">
          <input v-model="theme[c.key]" type="color" class="size-9 cursor-pointer rounded-lg border border-line bg-transparent p-0" />
          <span>{{ c.label }}</span>
        </label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Card</legend>
      <div class="segmented self-start" role="group" aria-label="Card shape">
        <button v-for="s in SHAPES" :key="s.key" type="button" :aria-pressed="theme.shape === s.key" @click="theme.shape = s.key">{{ s.label }}</button>
      </div>
      <label class="field">
        Back pattern
        <select v-model="theme.backPattern">
          <option v-for="p in PATTERNS" :key="p" :value="p">{{ PATTERN_LABELS[p] }}</option>
        </select>
      </label>
      <label class="field">
        <span class="flex justify-between">Corner roundness <output class="font-normal text-muted tabular-nums">{{ theme.radius }}px</output></span>
        <input v-model.number="theme.radius" type="range" min="0" max="40" step="1" />
      </label>
    </fieldset>

    <fieldset>
      <legend>Flip animation</legend>
      <div class="segmented self-start" role="group" aria-label="Flip direction">
        <button type="button" :aria-pressed="theme.flipAxis === 'y'" @click="theme.flipAxis = 'y'">↔ Sideways</button>
        <button type="button" :aria-pressed="theme.flipAxis === 'x'" @click="theme.flipAxis = 'x'">↕ Vertical</button>
      </div>
      <label class="field">
        <span class="flex justify-between">Speed <output class="font-normal text-muted tabular-nums">{{ (theme.flipMs / 1000).toFixed(1) }}s</output></span>
        <input v-model.number="theme.flipMs" type="range" min="150" max="1500" step="50" />
      </label>
    </fieldset>
  </div>
</template>
