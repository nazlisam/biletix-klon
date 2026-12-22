<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

defineProps<{ active: boolean; disabled?: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <BaseButton
    variant="ghost"
    size="sm"
    :disabled="disabled"
    :aria-pressed="active"
    :aria-label="active ? 'Favorilerden çıkar' : 'Favorilere ekle'"
    class="fav"
    :class="{ 'fav--active': active }"
    @click.stop.prevent="emit('toggle')"
  >
    <BaseIcon :name="active ? 'heart-filled' : 'heart'" :size="20" />
  </BaseButton>
</template>

<style scoped>
.fav { color: var(--color-text); background: rgb(255 255 255 / 0.9); border-radius: 50%; padding: 6px; }
.fav--active { color: var(--color-danger); }
</style>
