<script setup lang="ts">
import EmptyState from '~/components/molecules/EmptyState.vue'
import CheckoutSummary from '~/components/organisms/CheckoutSummary.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

useSeoMeta({ title: 'Sepetim – Biletix Klon', robots: 'noindex' })
const cart = useCartStore()
</script>

<template>
  <div>
    <h1>Sepetim</h1>
    <ClientOnly>
      <EmptyState v-if="cart.isEmpty" title="Sepetiniz boş" message="Etkinlikleri keşfedip bilet ekleyin." />
      <CheckoutSummary v-else editable>
        <template #actions>
          <BaseButton to="/checkout">Ödemeye geç</BaseButton>
        </template>
      </CheckoutSummary>
    </ClientOnly>
    <BaseButton v-if="cart.isEmpty" variant="outline" to="/">Ana sayfaya dön</BaseButton>
  </div>
</template>
