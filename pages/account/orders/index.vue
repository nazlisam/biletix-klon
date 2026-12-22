<script setup lang="ts">
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { onMounted } from 'vue'
definePageMeta({ layout: 'account', middleware: ['auth'] })
const { orders, loading, fetchMine } = useOrders()
onMounted(fetchMine)
</script>

<template>
  <div class="page">
<h1>Siparişlerim</h1><BaseSpinner v-if="loading" />
<EmptyState v-else-if="!orders.length" title="Sipariş yok" message="Henüz bilet almadınız." />
<NuxtLink v-for="o in orders" :key="o.id" class="card" :to="`/account/orders/${o.id}`">{{ new Date(o.createdAt).toLocaleDateString('tr-TR') }} · {{ o.items.length }} kalem · <BasePrice :amount="o.total" /></NuxtLink>
  </div>
</template>
