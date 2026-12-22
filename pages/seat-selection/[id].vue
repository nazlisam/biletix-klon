<script setup lang="ts">
import SeatMap from '~/components/organisms/SeatMap.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

import { computed, ref } from "vue"
import { onMounted } from "vue"
const route = useRoute()
const id = String(route.params.id)
const { data, error: eventError } = await useEvent(id)
if (eventError.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Etkinlik bulunamadı', fatal: true })
const event = data.value.data
const session = event.sessions.find((s) => s.id === route.query.sessionId) ?? event.sessions[0]
const categories = session?.ticketCategories ?? []
const { seats, selectedSeats, total, loading, error, load, toggle, maxSeats } = useSeatSelection(id, session?.id ?? '', categories)
const { addToCart } = useCart()
onMounted(load)

async function add() {
  for (const c of categories) {
    const ids = selectedSeats.value.filter((s) => s.ticketCategoryId === c.id).map((s) => s.id)
    if (ids.length && session) addToCart({ eventId: event.id, sessionId: session.id, ticketCategoryId: c.id, title: event.title, imageUrl: event.imageUrl, unitPrice: c.price, quantity: ids.length, seatIds: ids }, false)
  }
  await navigateTo('/cart')
}
useSeoMeta({ title: `Koltuk seçimi – ${event.title}`, robots: 'noindex' })
</script>

<template>
  <div>
    <h1>{{ event.title }} – Koltuk seçimi</h1>
    <ErrorState v-if="error" title="Hata" :message="error" @retry="load" />
    <BaseSpinner v-else-if="loading" />
    <SeatMap v-else :seats="seats" @toggle="toggle" />
    <p>{{ selectedSeats.length }} / {{ maxSeats }} koltuk · <BasePrice :amount="total" /></p>
    <BaseButton :disabled="!selectedSeats.length" @click="add">Sepete ekle</BaseButton>
  </div>
</template>
