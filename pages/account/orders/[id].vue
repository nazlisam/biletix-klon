<script setup lang="ts">
import { onMounted, ref } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { generatePnr } from '~/utils/pnr'
import type { ApiResponse, CartItem, Event, Order, Venue } from '~/types'

definePageMeta({ layout: 'account', middleware: ['auth'] })

const route = useRoute()
const { public: { apiBase } } = useRuntimeConfig()
const { fetchOne } = useOrders()
const order = ref<Order | null>(null)
const details = ref<Record<string, { date: string; place: string; category: string }>>({})
const loading = ref(true)
const format = (iso: string) => new Date(iso).toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Istanbul' })

// Siparişte yalnızca kimlikler saklanır; tarih, mekan ve kategori adı API'den tamamlanır
async function loadDetail(item: CartItem) {
  try {
    const { data: event } = await $fetch<ApiResponse<Event>>(`${apiBase}/events/${item.eventId}`)
    const session = event.sessions.find((s) => s.id === item.sessionId)
    const { data: venues } = await $fetch<ApiResponse<Venue[]>>(`${apiBase}/venues`)
    const venue = venues.find((v) => v.id === event.venueId)
    details.value[item.id] = {
      date: session ? format(session.startsAt) : '',
      place: event.venueLabel ?? [venue?.name, event.city].filter(Boolean).join(', '),
      category: session?.ticketCategories.find((c) => c.id === item.ticketCategoryId)?.name ?? ''
    }
  } catch {
    // Etkinlik bulunamazsa sipariş bilgileri yine gösterilir
  }
}

onMounted(async () => {
  try {
    order.value = await fetchOne(String(route.params.id))
    await Promise.all(order.value?.items.map(loadDetail) ?? [])
  } catch {
    order.value = null
  }
  loading.value = false
})
</script>

<template>
  <div class="detail">
    <NuxtLink to="/account?tab=orders" class="detail__back">← Biletlerime dön</NuxtLink>
    <h1>Sipariş detayı</h1>
    <BaseSpinner v-if="loading" />
    <EmptyState v-else-if="!order" title="Sipariş bulunamadı" message="Bu sipariş size ait olmayabilir." />
    <template v-else>
      <header class="box detail__head">
        <div>
          <strong class="detail__pnr">{{ order.pnr ?? generatePnr(order.id) }}</strong>
          <p class="muted">Sipariş tarihi: {{ format(order.createdAt) }}</p>
        </div>
        <span class="detail__status">{{ order.status === 'paid' ? 'Ödendi' : order.status }}</span>
      </header>

      <article v-for="i in order.items" :key="i.id" class="box ticket">
        <img :src="i.imageUrl" :alt="i.title" class="ticket__img">
        <div class="ticket__info">
          <h2>{{ i.title }}</h2>
          <p v-if="details[i.id]?.date">{{ details[i.id]?.date }}</p>
          <p v-if="details[i.id]?.place">{{ details[i.id]?.place }}</p>
          <p class="muted">{{ details[i.id]?.category }} · {{ i.quantity }} adet</p>
          <p v-if="i.seatIds?.length" class="muted">Koltuk: {{ i.seatIds.join(', ') }}</p>
          <NuxtLink :to="`/event/${i.eventId}`" class="detail__back">Etkinlik sayfası →</NuxtLink>
        </div>
        <BasePrice :amount="i.unitPrice * i.quantity" />
      </article>

      <section class="box">
        <h2>Ödeme özeti</h2>
        <p class="row"><span>Bilet tutarı</span><BasePrice :amount="order.subtotal" /></p>
        <p class="row"><span>Hizmet bedeli</span><BasePrice :amount="order.serviceFee" /></p>
        <p class="row row--total"><span>Toplam</span><BasePrice :amount="order.total" /></p>
        <p class="muted">Kredi kartı ile ödendi (simülasyon). Teslimat: E-bilet.</p>
      </section>

      <BaseButton variant="outline" to="/">Yeni etkinliklere göz at</BaseButton>
    </template>
  </div>
</template>

<style scoped>
.detail { display: flex; flex-direction: column; gap: 16px; }
.detail h1, .detail h2, .detail p { margin: 0; }
.detail h2 { font-size: 1.05rem; }
.detail__back { color: var(--color-primary); font-weight: 600; font-size: 0.9rem; }
.box { border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 16px; display: flex; flex-direction: column; gap: 8px; }
.detail__head, .row { flex-direction: row; justify-content: space-between; align-items: center; }
.detail__head { display: flex; }
.row { display: flex; }
.row--total { border-top: 1px solid var(--color-border); padding-top: 10px; font-weight: 700; font-size: 1.1rem; }
.detail__pnr { color: var(--color-primary); letter-spacing: 0.08em; font-size: 1.2rem; }
.detail__status { padding: 4px 12px; border-radius: 999px; background: #e8f6ee; color: #0a7a3e; font-weight: 700; }
.ticket { display: grid; grid-template-columns: 180px 1fr auto; gap: 16px; align-items: start; }
.ticket__img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--radius); }
.ticket__info { display: flex; flex-direction: column; gap: 4px; }
.muted { color: var(--color-muted); font-size: 0.875rem; }
@media (max-width: 700px) { .ticket { grid-template-columns: 1fr; } }
</style>
