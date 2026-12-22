<script setup lang="ts">
import { computed, resolveComponent } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    to?: string
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button' }
)

const tag = computed(() => (props.to ? resolveComponent('NuxtLink') : 'button'))
const isDisabled = computed(() => props.disabled || props.loading)
const attrs = computed(() =>
  props.to
    ? { to: props.to, 'aria-disabled': isDisabled.value || undefined }
    : { type: props.type, disabled: isDisabled.value }
)
</script>

<template>
  <component
    :is="tag"
    v-bind="attrs"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'btn--disabled': isDisabled }]"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; font: inherit; font-weight: 600; border: 1px solid transparent; border-radius: var(--radius); cursor: pointer; transition: background 0.15s, border-color 0.15s, color 0.15s; white-space: nowrap; }
.btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.btn--sm { padding: 4px 12px; font-size: 0.8125rem; }
.btn--md { padding: 8px 18px; font-size: 0.9375rem; }
.btn--lg { padding: 12px 26px; font-size: 1.0625rem; }
.btn--block { display: flex; width: 100%; }
.btn--primary { background: var(--color-primary); color: #fff; }
.btn--primary:hover:not(.btn--disabled) { background: var(--color-primary-hover); }
.btn--secondary { background: var(--color-accent); color: #1b1b1f; }
.btn--secondary:hover:not(.btn--disabled) { filter: brightness(0.95); }
.btn--outline { background: transparent; color: var(--color-primary); border-color: var(--color-primary); }
.btn--outline:hover:not(.btn--disabled) { background: var(--color-primary-soft); }
.btn--ghost { background: transparent; color: var(--color-text); }
.btn--ghost:hover:not(.btn--disabled) { background: var(--color-surface); }
.btn--danger { background: var(--color-danger); color: #fff; }
.btn--disabled { opacity: 0.55; cursor: not-allowed; pointer-events: none; }
.btn__spinner { width: 1em; height: 1em; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
