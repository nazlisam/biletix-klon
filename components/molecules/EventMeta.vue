<script setup lang="ts">
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import { formatDateTime } from '~/utils/format'

defineProps<{ date?: string; venue?: string; city?: string }>()
</script>

<template>
  <ul class="meta">
    <li v-if="date" class="meta__row"><BaseIcon name="calendar" :size="14" /><span>{{ formatDateTime(date) }}</span></li>
    <li v-if="venue || city" class="meta__row">
      <BaseIcon name="map-pin" :size="14" /><span>{{ [venue, city].filter(Boolean).join(', ') }}</span>
    </li>
  </ul>
</template>

<style scoped>
.meta { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; font-size: 0.8125rem; color: var(--color-muted); }
.meta__row { display: flex; align-items: center; gap: 6px; }
</style>
