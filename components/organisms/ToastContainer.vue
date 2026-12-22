<script setup lang="ts">
import ToastItem from '~/components/molecules/ToastItem.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
</script>

<template>
  <div class="toasts" aria-live="polite">
    <TransitionGroup name="toast" tag="div" class="toasts__list">
      <ToastItem v-for="t in ui.toasts" :key="t.id" :toast="t" @close="ui.removeToast" />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts { position: fixed; top: 16px; right: 16px; z-index: 2000; pointer-events: none; }
.toasts__list { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.toasts__list > * { pointer-events: auto; }
.toast-enter-active, .toast-leave-active { transition: opacity 0.25s, transform 0.25s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(24px); }
@media (prefers-reduced-motion: reduce) { .toast-enter-active, .toast-leave-active { transition: none; } }
</style>
