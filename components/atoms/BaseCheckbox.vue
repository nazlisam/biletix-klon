<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ disabled?: boolean }>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <label class="check" :class="{ 'check--disabled': disabled }">
    <input v-model="model" v-bind="$attrs" type="checkbox" class="check__input" :disabled="disabled">
    <span class="check__box" aria-hidden="true" />
    <span class="check__label"><slot /></span>
  </label>
</template>

<style scoped>
.check { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.9375rem; }
.check--disabled { opacity: 0.55; cursor: not-allowed; }
.check__input { position: absolute; opacity: 0; width: 0; height: 0; }
.check__box { width: 18px; height: 18px; flex: none; border: 2px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-bg); display: inline-flex; align-items: center; justify-content: center; transition: background 0.15s, border-color 0.15s; }
.check__input:checked + .check__box { background: var(--color-primary); border-color: var(--color-primary); }
.check__input:checked + .check__box::after { content: ''; width: 5px; height: 9px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-1px, -1px); }
.check__input:focus-visible + .check__box { box-shadow: var(--focus-ring); }
</style>
