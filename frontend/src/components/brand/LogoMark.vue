<script setup lang="ts">
import { useId } from 'vue'

/**
 * The Think Aloud mark: two overlapping speech bubbles with thought dots.
 * Vector redraw of the registered logo. Replace with the original artwork
 * file when available (see docs/brand.md).
 */
withDefaults(defineProps<{ size?: number | string; title?: string }>(), { size: 40, title: '' })
const id = useId()
</script>

<template>
  <svg
    class="logo-mark"
    viewBox="205 55 460 340"
    :width="size"
    :height="typeof size === 'number' ? size * (340 / 460) : undefined"
    :role="title ? 'img' : undefined"
    :aria-hidden="title ? undefined : 'true'"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title v-if="title">{{ title }}</title>
    <defs>
      <linearGradient :id="`${id}-a`" x1="278" y1="0" x2="598" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#2A96D7" />
        <stop offset="0.45" stop-color="#3F8FD3" />
        <stop offset="1" stop-color="#9D50A0" />
      </linearGradient>
      <linearGradient :id="`${id}-b`" x1="340" y1="0" x2="655" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#9D50A0" />
        <stop offset="0.5" stop-color="#4F7FCB" />
        <stop offset="1" stop-color="#13A2E8" />
      </linearGradient>
      <clipPath :id="`${id}-clip`">
        <path d="M452 385A112 112 0 0 1 340 273A112 112 0 0 1 452 160H543A112 112 0 0 1 655 272V385Z" />
      </clipPath>
    </defs>
    <circle cx="272" cy="288" r="38" fill="#1A9DE1" />
    <circle cx="238" cy="348" r="25" fill="#13A2E8" />
    <rect x="278" y="62" width="320" height="230" rx="115" :fill="`url(#${id}-a)`" />
    <path d="M452 385A112 112 0 0 1 340 273A112 112 0 0 1 452 160H543A112 112 0 0 1 655 272V385Z" :fill="`url(#${id}-b)`" />
    <rect x="278" y="62" width="320" height="230" rx="115" fill="#2B3189" :clip-path="`url(#${id}-clip)`" />
  </svg>
</template>
