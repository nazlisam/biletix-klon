<script setup lang="ts">
export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

defineProps<{
  options: SelectOption[]
  placeholder?: string
  invalid?: boolean
}>()
const model = defineModel<string | number>({ default: '' })
</script>

<template>
  <select v-model="model" class="select" :class="{ 'select--invalid': invalid }" :aria-invalid="invalid || undefined">
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
    <option v-for="o in options" :key="o.value" :value="o.value" :disabled="o.disabled">{{ o.label }}</option>
  </select>
</template>

<style scoped>
.select { width: 100%; padding: 9px 32px 9px 12px; font: inherit; color: var(--color-text); background: var(--color-bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%236b7280' stroke-width='2'/%3E%3C/svg%3E") no-repeat right 12px center; border: 1px solid var(--color-border); border-radius: var(--radius); appearance: none; cursor: pointer; }
.select:focus { outline: none; border-color: var(--color-primary); box-shadow: var(--focus-ring); }
.select--invalid { border-color: var(--color-danger); }
</style>
