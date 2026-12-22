<script setup lang="ts">
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import CartItemRow from '~/components/molecules/CartItem.vue'
import { useCart } from '~/composables/useCart'

const props = withDefaults(defineProps<{ editable?: boolean; showItems?: boolean }>(), { editable: false, showItems: true })
defineSlots<{ actions?(): unknown }>()

const { items, subtotal, serviceFee, total, isEmpty, countdown, updateQuantity, removeFromCart } = useCart()

const onQuantity = (id: string, quantity: number) => { if (props.editable) updateQuantity(id, quantity) }
const onRemove = (id: string) => { if (props.editable) removeFromCart(id) }
</script>

<template>
  <aside class="summary" aria-label="Sipariş özeti">
    <h2 class="summary__title">Sipariş özeti</h2>
    <p v-if="!isEmpty" class="summary__timer">Bilet tutma süresi: <strong>{{ countdown }}</strong></p>

    <template v-if="showItems">
      <CartItemRow
        v-for="it in items"
        :key="it.id"
        :item="it"
        compact
        :readonly="!editable"
        @update-quantity="onQuantity"
        @remove="onRemove"
      />
    </template>

    <BaseDivider />
    <dl class="summary__lines">
      <div><dt>Ara toplam</dt><dd><BasePrice :amount="subtotal" /></dd></div>
      <div><dt>Hizmet bedeli</dt><dd><BasePrice :amount="serviceFee" /></dd></div>
      <div class="summary__total"><dt>Toplam</dt><dd><BasePrice :amount="total" size="lg" /></dd></div>
    </dl>
    <div class="summary__actions"><slot name="actions" /></div>
  </aside>
</template>

<style scoped>
.summary { padding: 16px; background: var(--color-surface); border-radius: var(--radius-lg); }
.summary__title { margin: 0 0 8px; font-size: 1.125rem; }
.summary__timer { margin: 0 0 8px; font-size: 0.875rem; color: var(--color-warning); }
.summary__lines { margin: 0; display: flex; flex-direction: column; gap: 8px; }
.summary__lines div { display: flex; align-items: center; justify-content: space-between; }
.summary__lines dt { color: var(--color-muted); }
.summary__lines dd { margin: 0; }
.summary__total dt { color: var(--color-text); font-weight: 700; }
.summary__actions { margin-top: 16px; display: flex; flex-direction: column; gap: 8px; }
</style>
