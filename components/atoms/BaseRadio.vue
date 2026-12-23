<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ value: string | number; label?: string; disabled?: boolean }>()
const model = defineModel<string | number>()
</script>

<template>
  <label class="radio" :class="{ 'radio--disabled': disabled }">
    <input v-model="model" v-bind="$attrs" type="radio" class="radio__input" :value="value" :disabled="disabled">
    <span class="radio__dot" aria-hidden="true" />
    <span><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.radio { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.9375rem; }
.radio--disabled { opacity: 0.55; cursor: not-allowed; }
.radio__input { position: absolute; opacity: 0; width: 0; height: 0; }
.radio__dot { width: 18px; height: 18px; flex: none; border: 2px solid var(--color-border); border-radius: 50%; background: var(--color-bg); display: inline-flex; align-items: center; justify-content: center; }
.radio__input:checked + .radio__dot { border-color: var(--color-primary); }
.radio__input:checked + .radio__dot::after { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--color-primary); }
.radio__input:focus-visible + .radio__dot { box-shadow: var(--focus-ring); }
</style>