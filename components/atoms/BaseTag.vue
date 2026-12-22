<script setup lang="ts">
defineProps<{ label: string; removable?: boolean }>()
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="tag">
    {{ label }}
    <button v-if="removable" type="button" class="tag__remove" :aria-label="`${label} etiketini kaldır`" @click="emit('remove')">×</button>
  </span>
</template>

<style scoped>
.tag { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; font-size: 0.8125rem; color: var(--color-primary); background: var(--color-primary-soft); border-radius: 999px; }
.tag__remove { padding: 0 2px; font-size: 1rem; line-height: 1; color: inherit; background: none; border: 0; cursor: pointer; border-radius: 50%; }
.tag__remove:focus-visible { outline: none; box-shadow: var(--focus-ring); }
</style>
