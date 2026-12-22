<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ amount: number; currency?: string; old?: number; size?: 'sm' | 'md' | 'lg' }>(),
  { currency: 'TRY', size: 'md' }
)

const fmt = (n: number) => n.toLocaleString('tr-TR', { style: 'currency', currency: props.currency, maximumFractionDigits: 2 })
const current = computed(() => fmt(props.amount))
const previous = computed(() => (props.old !== undefined && props.old > props.amount ? fmt(props.old) : null))
</script>

<template>
  <span class="price" :class="`price--${size}`">
    <s v-if="previous" class="price__old">{{ previous }}</s>
    <span class="price__now">{{ current }}</span>
  </span>
</template>

<style scoped>
.price { display: inline-flex; align-items: baseline; gap: 6px; font-variant-numeric: tabular-nums; }
.price__now { font-weight: 700; color: var(--color-text); }
.price__old { color: var(--color-muted); font-size: 0.85em; }
.price--sm { font-size: 0.875rem; }
.price--md { font-size: 1rem; }
.price--lg { font-size: 1.5rem; }
</style>
