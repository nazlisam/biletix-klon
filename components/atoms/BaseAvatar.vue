<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; src?: string; size?: number }>(), { size: 36 })

const initials = computed(() =>
  props.name.trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toLocaleUpperCase('tr')).join('') || '?'
)
// İsimden sabit bir renk tonu üretir
const hue = computed(() => [...props.name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0))
</script>

<template>
  <span class="avatar" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.4}px`, background: `hsl(${hue} 45% 40%)` }">
    <img v-if="src" :src="src" :alt="name" class="avatar__img">
    <span v-else aria-hidden="true">{{ initials }}</span>
    <span v-if="!src" class="sr-only">{{ name }}</span>
  </span>
</template>

<style scoped>
.avatar { display: inline-flex; align-items: center; justify-content: center; flex: none; overflow: hidden; color: #fff; font-weight: 700; border-radius: 50%; }
.avatar__img { width: 100%; height: 100%; object-fit: cover; }
</style>
