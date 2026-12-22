<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search' | 'date'
    invalid?: boolean
  }>(),
  { type: 'text' }
)
const model = defineModel<string>({ default: '' })
</script>

<template>
  <input v-model="model" class="input" :class="{ 'input--invalid': invalid }" :type="type" :aria-invalid="invalid || undefined">
</template>

<style scoped>
.input { width: 100%; padding: 9px 12px; font: inherit; color: var(--color-text); background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); transition: border-color 0.15s, box-shadow 0.15s; }
.input::placeholder { color: var(--color-muted); }
.input:focus { outline: none; border-color: var(--color-primary); box-shadow: var(--focus-ring); }
.input:disabled { background: var(--color-surface); cursor: not-allowed; }
.input--invalid { border-color: var(--color-danger); }
</style>
