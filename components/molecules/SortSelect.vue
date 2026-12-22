<script setup lang="ts">
import BaseSelect, { type SelectOption } from '~/components/atoms/BaseSelect.vue'

withDefaults(defineProps<{ options?: SelectOption[]; label?: string }>(), {
  label: 'Sırala',
  options: () => [
    { value: 'date', label: 'Tarihe göre' },
    { value: 'popular', label: 'Popülerlik' },
    { value: 'price_asc', label: 'Fiyat (artan)' },
    { value: 'price_desc', label: 'Fiyat (azalan)' }
  ]
})
const model = defineModel<string>({ default: 'date' })
</script>

<template>
  <label class="sort">
    <span class="sort__label">{{ label }}</span>
    <BaseSelect v-model="model" :options="options" />
  </label>
</template>

<style scoped>
.sort { display: inline-flex; align-items: center; gap: 8px; }
.sort__label { font-size: 0.875rem; color: var(--color-muted); white-space: nowrap; }
</style>
