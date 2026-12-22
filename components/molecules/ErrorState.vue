<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

withDefaults(
  defineProps<{ title?: string; message?: string; retryLabel?: string; retryable?: boolean }>(),
  { title: 'Bir şeyler ters gitti', message: 'Veriler yüklenemedi. Lütfen tekrar deneyin.', retryLabel: 'Tekrar dene', retryable: true }
)
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="error" role="alert">
    <BaseIcon name="alert" :size="48" class="error__icon" />
    <h3 class="error__title">{{ title }}</h3>
    <p class="error__msg">{{ message }}</p>
    <BaseButton v-if="retryable" variant="outline" @click="emit('retry')">{{ retryLabel }}</BaseButton>
  </div>
</template>

<style scoped>
.error { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 48px 16px; text-align: center; }
.error__icon { color: var(--color-danger); }
.error__title { margin: 8px 0 0; }
.error__msg { margin: 0 0 8px; color: var(--color-muted); max-width: 40ch; }
</style>
