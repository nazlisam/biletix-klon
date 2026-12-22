<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{ src: string; alt: string; ratio?: string; fit?: 'cover' | 'contain'; lazy?: boolean }>(),
  { ratio: '3 / 4', fit: 'cover', lazy: true }
)

const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
</script>

<template>
  <div class="img" :style="{ aspectRatio: ratio }">
    <img v-if="!failed" :src="src" :alt="alt" :loading="lazy ? 'lazy' : 'eager'" :style="{ objectFit: fit }" @error="failed = true">
    <div v-else class="img__fallback" role="img" :aria-label="alt">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></svg>
    </div>
  </div>
</template>

<style scoped>
.img { width: 100%; overflow: hidden; background: var(--color-surface); }
.img img { width: 100%; height: 100%; display: block; }
.img__fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--color-muted); }
</style>
