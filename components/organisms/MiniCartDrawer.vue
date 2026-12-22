<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import CartItemRow from '~/components/molecules/CartItem.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useCart } from '~/composables/useCart'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
const { items, subtotal, isEmpty, countdown, updateQuantity, removeFromCart } = useCart()
const open = computed(() => ui.drawer === 'mini-cart')
</script>

<template>
  <BaseOverlay :open="open" align="end" @close="ui.closeDrawer()">
    <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="minicart-title">
      <header class="drawer__head">
        <h2 id="minicart-title" class="drawer__title">Sepetim</h2>
        <BaseButton variant="ghost" size="sm" aria-label="Kapat" @click="ui.closeDrawer()"><BaseIcon name="close" /></BaseButton>
      </header>

      <EmptyState v-if="isEmpty" icon="cart" title="Sepetiniz boş" message="Beğendiğiniz etkinliklerin biletlerini buraya ekleyin." />
      <template v-else>
        <p class="drawer__timer">Bilet tutma süresi: <strong>{{ countdown }}</strong></p>
        <div class="drawer__body">
          <CartItemRow
            v-for="it in items"
            :key="it.id"
            :item="it"
            compact
            @update-quantity="updateQuantity"
            @remove="removeFromCart"
          />
        </div>
        <footer class="drawer__foot">
          <div class="drawer__sum"><span>Ara toplam</span><BasePrice :amount="subtotal" size="lg" /></div>
          <BaseButton to="/cart" variant="outline" block @click="ui.closeDrawer()">Sepete git</BaseButton>
          <BaseButton to="/checkout" block @click="ui.closeDrawer()">Ödemeye geç</BaseButton>
        </footer>
      </template>
    </aside>
  </BaseOverlay>
</template>

<style scoped>
.drawer { display: flex; flex-direction: column; width: min(400px, 100%); height: 100%; background: var(--color-bg); }
.drawer__head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--color-border); }
.drawer__title { margin: 0; font-size: 1.125rem; }
.drawer__timer { margin: 0; padding: 8px 16px; font-size: 0.875rem; background: var(--color-warning-soft); color: var(--color-warning); }
.drawer__body { flex: 1; overflow-y: auto; padding: 0 16px; }
.drawer__foot { display: flex; flex-direction: column; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--color-border); }
.drawer__sum { display: flex; align-items: center; justify-content: space-between; }
</style>
