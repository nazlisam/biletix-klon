<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import type { CartItem } from '~/types'

const props = defineProps<{ item: CartItem; subtitle?: string; compact?: boolean; readonly?: boolean }>()
const emit = defineEmits<{ 'update-quantity': [id: string, quantity: number]; remove: [id: string] }>()

// Koltuklu biletlerde adet, seçilen koltuk sayısıdır; elle değiştirilemez
const fixedQuantity = () => props.readonly || !!props.item.seatIds?.length
</script>

<template>
  <article class="item" :class="{ 'item--compact': compact }">
    <div class="item__img"><BaseImage :src="item.imageUrl" :alt="item.title" ratio="1 / 1" /></div>
    <div class="item__main">
      <h4 class="item__title">{{ item.title }}</h4>
      <p v-if="subtitle" class="item__sub">{{ subtitle }}</p>
      <p v-if="item.seatIds?.length" class="item__sub">{{ item.seatIds.length }} koltuk seçildi</p>
      <div class="item__row">
        <QuantitySelector
          v-if="!fixedQuantity()"
          :model-value="item.quantity"
          @update:model-value="emit('update-quantity', item.id, $event)"
        />
        <span v-else class="item__qty">{{ item.quantity }} adet</span>
        <BasePrice :amount="item.unitPrice * item.quantity" />
      </div>
    </div>
    <BaseButton v-if="!readonly" variant="ghost" size="sm" aria-label="Sepetten çıkar" @click="emit('remove', item.id)">
      <BaseIcon name="trash" :size="18" />
    </BaseButton>
  </article>
</template>

<style scoped>
.item { display: grid; grid-template-columns: 80px 1fr auto; gap: 12px; align-items: start; padding: 12px 0; border-bottom: 1px solid var(--color-border); }
.item--compact { grid-template-columns: 56px 1fr auto; }
.item__title { margin: 0; font-size: 0.9375rem; }
.item__sub { margin: 2px 0 0; font-size: 0.8125rem; color: var(--color-muted); }
.item__row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; }
.item__qty { font-size: 0.875rem; color: var(--color-muted); }
</style>
