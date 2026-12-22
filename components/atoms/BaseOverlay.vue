<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(
  defineProps<{ open: boolean; align?: 'center' | 'start' | 'end'; zIndex?: number }>(),
  { align: 'center', zIndex: 1000 }
)
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

// Açıkken: Esc ile kapat + sayfa kaydırmasını kilitle (yalnızca istemci)
watch(
  () => props.open,
  (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    } else {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <Transition name="fade">
    <div v-if="open" class="overlay" :class="`overlay--${align}`" :style="{ zIndex }" @click.self="emit('close')">
      <slot />
    </div>
  </Transition>
</template>

<style scoped>
.overlay { position: fixed; inset: 0; display: flex; background: rgb(0 0 0 / 0.5); }
.overlay--center { align-items: center; justify-content: center; }
.overlay--start { justify-content: flex-start; }
.overlay--end { justify-content: flex-end; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
