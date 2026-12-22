<script setup lang="ts">
withDefaults(defineProps<{ rows?: number; invalid?: boolean }>(), { rows: 4 })
const model = defineModel<string>({ default: '' })
</script>

<template>
  <textarea v-model="model" class="textarea" :class="{ 'textarea--invalid': invalid }" :rows="rows" :aria-invalid="invalid || undefined" />
</template>

<style scoped>
.textarea { width: 100%; padding: 9px 12px; font: inherit; color: var(--color-text); border: 1px solid var(--color-border); border-radius: var(--radius); resize: vertical; }
.textarea:focus { outline: none; border-color: var(--color-primary); box-shadow: var(--focus-ring); }
.textarea--invalid { border-color: var(--color-danger); }
</style>
