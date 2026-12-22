<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'

const min = defineModel<number | undefined>('min')
const max = defineModel<number | undefined>('max')
const emit = defineEmits<{ apply: [range: { min?: number; max?: number }] }>()

const toNum = (v: string): number | undefined => {
  const n = Number(v)
  return v.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : n
}
const minText = computed({ get: () => min.value?.toString() ?? '', set: (v: string) => { min.value = toNum(v) } })
const maxText = computed({ get: () => max.value?.toString() ?? '', set: (v: string) => { max.value = toNum(v) } })
const invalid = computed(() => min.value !== undefined && max.value !== undefined && min.value > max.value)
</script>

<template>
  <div class="range">
    <div class="range__inputs">
      <BaseInput v-model="minText" type="number" placeholder="En az" aria-label="En düşük fiyat" :invalid="invalid" />
      <span aria-hidden="true">–</span>
      <BaseInput v-model="maxText" type="number" placeholder="En çok" aria-label="En yüksek fiyat" :invalid="invalid" />
    </div>
    <p v-if="invalid" class="range__error" role="alert">En az değer, en çok değerden büyük olamaz</p>
    <BaseButton size="sm" variant="outline" :disabled="invalid" @click="emit('apply', { min, max })">Uygula</BaseButton>
  </div>
</template>

<style scoped>
.range { display: flex; flex-direction: column; gap: 8px; }
.range__inputs { display: flex; align-items: center; gap: 8px; }
.range__error { margin: 0; font-size: 0.8125rem; color: var(--color-danger); }
</style>
