<script setup lang="ts">
import { computed, useId } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = defineProps<{ label: string; error?: string; hint?: string; required?: boolean }>()
defineSlots<{ default(props: { id: string; invalid: boolean; describedBy: string | undefined }): unknown }>()

const id = useId()
const messageId = computed(() => `${id}-msg`)
const describedBy = computed(() => (props.error || props.hint ? messageId.value : undefined))
</script>

<template>
  <div class="field">
    <label class="field__label" :for="id">
      {{ label }}<span v-if="props.required" class="field__req" aria-hidden="true"> *</span>
    </label>
    <slot :id="id" :invalid="!!error" :describedBy="describedBy" />
    <p v-if="error" :id="messageId" class="field__msg field__msg--error" role="alert">
      <BaseIcon name="alert" :size="14" />{{ error }}
    </p>
    <p v-else-if="hint" :id="messageId" class="field__msg">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: 6px; }
.field__label { font-size: 0.875rem; font-weight: 600; }
.field__req { color: var(--color-danger); }
.field__msg { display: flex; align-items: center; gap: 4px; margin: 0; font-size: 0.8125rem; color: var(--color-muted); }
.field__msg--error { color: var(--color-danger); }
</style>
