<script setup lang="ts">
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { onMounted, ref } from 'vue'
import type { Order } from '~/types'
definePageMeta({ layout: 'account', middleware: ['auth'] })
const { fetchOne } = useOrders()
const order = ref<Order | null>(null)
const loading = ref(true)
onMounted(async () => {
  try { order.value = await fetchOne(String(useRoute().params.id)) } catch { order.value = null }
  loading.value = false
})
</script>

<template>
  <div class="page">
<h1>Sipariş detayı</h1><BaseSpinner v-if="loading" />
<EmptyState v-else-if="!order" title="Sipariş bulunamadı" message="Bu sipariş size ait olmayabilir." />
<template v-else><div v-for="i in order.items" :key="i.id" class="card">{{ i.title }} × {{ i.quantity }} · <BasePrice :amount="i.unitPrice * i.quantity" /></div><p>Toplam: <BasePrice :amount="order.total" /></p></template>
  </div>
</template>
