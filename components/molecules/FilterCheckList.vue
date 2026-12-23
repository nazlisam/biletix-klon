<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import type { FacetOption } from '~/types'

const props = defineProps<{ options: FacetOption[]; selected: string[]; label: string }>()
const emit = defineEmits<{ change: [values: string[]] }>()

const term = ref('')
const lower = (s: string) => s.toLocaleLowerCase('tr')
const visible = computed(() => props.options.filter((o) => lower(o.label).includes(lower(term.value))))
const toggle = (value: string, on: boolean) =>
  emit('change', on ? [...props.selected, value] : props.selected.filter((v) => v !== value))
</script>

<template>
  <div class="list">
    <BaseInput v-model="term" placeholder="Filtrele" :aria-label="`${label} ara`" />
    <div class="list__scroll">
      <BaseCheckbox v-for="o in visible" :key="o.value" :model-value="selected.includes(o.value)" @update:model-value="toggle(o.value, $event)">
        {{ o.label }}<template v-if="o.count !== undefined"> ({{ o.count }})</template>
      </BaseCheckbox>
    </div>
  </div>
</template>

<style scoped>
.list { display: flex; flex-direction: column; gap: 10px; }
.list__scroll { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; max-height: 136px; overflow-y: auto; font-size: 0.8125rem; }
.list__scroll :deep(.check) { font-size: 0.8125rem; }
</style>
