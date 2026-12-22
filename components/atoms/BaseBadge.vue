<script setup lang="ts">
withDefaults(
  defineProps<{ variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' }>(),
  { variant: 'neutral' }
)
</script>

<template>
  <span class="badge" :class="`badge--${variant}`"><slot /></span>
</template>

<style scoped>
.badge { display: inline-block; padding: 2px 8px; font-size: 0.75rem; font-weight: 700; line-height: 1.5; border-radius: 999px; white-space: nowrap; }
.badge--neutral { background: var(--color-surface); color: var(--color-muted); }
.badge--primary { background: var(--color-primary-soft); color: var(--color-primary); }
.badge--success { background: var(--color-success-soft); color: var(--color-success); }
.badge--warning { background: var(--color-warning-soft); color: var(--color-warning); }
.badge--danger { background: var(--color-danger-soft); color: var(--color-danger); }
.badge--info { background: var(--color-info-soft); color: var(--color-info); }
</style>
