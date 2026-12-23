<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
definePageMeta({ layout: 'checkout', middleware: ['auth'], checkoutStep: 'confirmation' })
const id = String(useRoute().query.id ?? '')
</script>

<template>
  <div class="page">
<h1>Biletleriniz oluşturuldu 🎉</h1><p>Sipariş no: {{ id }}</p>
<div class="row"><BaseButton :to="`/account/orders/${id}`">Sipariş detayı</BaseButton><BaseButton variant="outline" to="/">Ana sayfa</BaseButton></div>
  </div>
</template>
