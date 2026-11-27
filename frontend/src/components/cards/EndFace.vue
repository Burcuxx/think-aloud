<template>
  <div class="end-face">
    <span class="end-face__icon" aria-hidden="true">✨</span>
    <strong>End of stack</strong>
    <span>Click to shuffle &amp; restart</span>
  </div>
</template>

<style scoped>
.end-face {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  background: var(--face-bg);
  color: var(--face-text);
  font-family: var(--card-font);
  border: 3px dashed color-mix(in srgb, var(--face-text) 30%, transparent);
  border-radius: var(--card-radius);
  text-align: center;
  padding: 1rem;
}
.end-face__icon {
  font-size: 2.5rem;
}
</style>
