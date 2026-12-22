<script setup lang="ts">
import { computed } from 'vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import type { TicketCategory } from '~/types'

const props = defineProps<{ category: TicketCategory }>()
const model = defineModel<number>({ default: 0 })

const soldOut = computed(() => props.category.available <= 0)
const lowStock = computed(() => !soldOut.value && props.category.available <= 10)
</script>

<template>
  <div class="row" :class="{ 'row--soldout': soldOut }">
    <div class="row__info">
      <strong>{{ category.name }}</strong>
      <BaseBadge v-if="soldOut" variant="danger">Tükendi</BaseBadge>
      <BaseBadge v-else-if="lowStock" variant="warning">Son {{ category.available }} bilet</BaseBadge>
    </div>
    <BasePrice :amount="category.price" :currency="category.currency" />
    <QuantitySelector v-model="model" :min="0" :max="Math.min(10, category.available)" :disabled="soldOut" />
  </div>
</template>

<style scoped>
.row { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--color-border); }
.row--soldout { opacity: 0.6; }
.row__info { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
@media (max-width: 560px) { .row { grid-template-columns: 1fr auto; } .row__info { grid-column: 1 / -1; } }
</style>
