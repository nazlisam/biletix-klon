<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName } from '~/types'

withDefaults(
  defineProps<{ icon?: IconName; title: string; message?: string; actionLabel?: string; actionTo?: string }>(),
  { icon: 'ticket' }
)
const emit = defineEmits<{ action: [] }>()
</script>

<template>
  <div class="empty">
    <BaseIcon :name="icon" :size="48" class="empty__icon" />
    <h3 class="empty__title">{{ title }}</h3>
    <p v-if="message" class="empty__msg">{{ message }}</p>
    <BaseButton v-if="actionLabel" :to="actionTo" @click="emit('action')">{{ actionLabel }}</BaseButton>
  </div>
</template>

<style scoped>
.empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 48px 16px; text-align: center; }
.empty__icon { color: var(--color-muted); }
.empty__title { margin: 8px 0 0; }
.empty__msg { margin: 0 0 8px; color: var(--color-muted); max-width: 40ch; }
</style>
