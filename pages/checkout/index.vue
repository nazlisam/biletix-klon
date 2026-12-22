<script setup lang="ts">
import AddressModal from '~/components/organisms/AddressModal.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { onMounted } from 'vue'
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'], checkoutStep: 'address' })
const state = useState('checkout', () => ({ addressId: '', delivery: 'eticket' }))
const { addresses, loading, fetchAll } = useAddresses()
const ui = useUiStore()
onMounted(fetchAll)
</script>

<template>
  <div class="page">
<h1>Adres seçimi</h1><BaseSpinner v-if="loading" />
<EmptyState v-else-if="!addresses.length" title="Kayıtlı adres yok" message="Devam etmek için adres ekleyin." />
<BaseRadio v-for="a in addresses" :key="a.id" v-model="state.addressId" :value="a.id" :label="`${a.title} – ${a.line}, ${a.district}/${a.city}`" />
<div class="row"><BaseButton variant="outline" @click="ui.openModal('address')">Adres ekle</BaseButton><BaseButton :disabled="!state.addressId" to="/checkout/delivery">Devam</BaseButton></div>
<AddressModal @saved="fetchAll" />
  </div>
</template>
