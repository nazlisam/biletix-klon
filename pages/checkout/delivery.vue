<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'
import CheckoutSummary from '~/components/organisms/CheckoutSummary.vue'
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'], checkoutStep: 'delivery' })
const state = useState('checkout', () => ({ addressId: '', delivery: 'eticket' }))
</script>

<template>
  <div class="page">
<h1>Teslimat</h1>
<BaseRadio v-model="state.delivery" value="eticket" label="E-bilet (e-posta)" />
<BaseRadio v-model="state.delivery" value="boxoffice" label="Gişeden teslim" />
<CheckoutSummary :show-items="false" />
<div class="row"><BaseButton variant="outline" to="/checkout">Geri</BaseButton><BaseButton to="/checkout/payment">Ödemeye geç</BaseButton></div>
  </div>
</template>
