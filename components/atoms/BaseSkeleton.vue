<script setup lang="ts">
withDefaults(defineProps<{ width?: string; height?: string; circle?: boolean }>(), { width: '100%', height: '1rem' })
</script>

<template>
  <span class="skeleton" :class="{ 'skeleton--circle': circle }" :style="{ width, height }" aria-hidden="true" />
</template>

<style scoped>
.skeleton { display: block; background: linear-gradient(90deg, var(--color-surface) 25%, #e9ecf0 37%, var(--color-surface) 63%); background-size: 400% 100%; border-radius: var(--radius-sm); animation: pulse 1.4s ease infinite; }
.skeleton--circle { border-radius: 50%; }
@keyframes pulse { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
@media (prefers-reduced-motion: reduce) { .skeleton { animation: none; } }
</style>
