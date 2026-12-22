<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(defineProps<{ min?: number; max?: number; disabled?: boolean }>(), { min: 1, max: 10 })
const model = defineModel<number>({ default: 1 })

const clamp = (n: number) => Math.min(props.max, Math.max(props.min, n))
const change = (delta: number) => { model.value = clamp(model.value + delta) }
</script>

<template>
  <div class="qty" role="group" aria-label="Adet">
    <BaseButton variant="outline" size="sm" aria-label="Azalt" :disabled="disabled || model <= min" @click="change(-1)">
      <BaseIcon name="minus" :size="14" />
    </BaseButton>
    <output class="qty__value" aria-live="polite">{{ model }}</output>
    <BaseButton variant="outline" size="sm" aria-label="Artır" :disabled="disabled || model >= max" @click="change(1)">
      <BaseIcon name="plus" :size="14" />
    </BaseButton>
  </div>
</template>

<style scoped>
.qty { display: inline-flex; align-items: center; gap: 10px; }
.qty__value { min-width: 1.5em; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
</style>
