<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName, ToastMessage } from '~/types'

const props = defineProps<{ toast: ToastMessage }>()
const emit = defineEmits<{ close: [id: string] }>()

const ICONS: Record<ToastMessage['type'], IconName> = { success: 'check', error: 'alert', info: 'info' }
const icon = computed(() => ICONS[props.toast.type])
</script>

<template>
  <div class="toast" :class="`toast--${toast.type}`" :role="toast.type === 'error' ? 'alert' : 'status'">
    <BaseIcon :name="icon" :size="18" />
    <span class="toast__msg">{{ toast.message }}</span>
    <BaseButton variant="ghost" size="sm" aria-label="Kapat" @click="emit('close', toast.id)">
      <BaseIcon name="close" :size="16" />
    </BaseButton>
  </div>
</template>

<style scoped>
.toast { display: flex; align-items: center; gap: 10px; min-width: 260px; max-width: 380px; padding: 10px 12px; background: var(--color-bg); border-left: 4px solid var(--color-info); border-radius: var(--radius); box-shadow: var(--shadow); }
.toast--success { border-left-color: var(--color-success); color: var(--color-success); }
.toast--error { border-left-color: var(--color-danger); color: var(--color-danger); }
.toast--info { border-left-color: var(--color-info); color: var(--color-info); }
.toast__msg { flex: 1; color: var(--color-text); font-size: 0.9375rem; }
</style>
