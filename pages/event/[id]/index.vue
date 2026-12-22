<script setup lang="ts">
import TicketCategoryRow from '~/components/molecules/TicketCategoryRow.vue'
import ReviewList from '~/components/organisms/ReviewList.vue'
import EventHero from '~/components/organisms/EventHero.vue'
import EventGrid from '~/components/organisms/EventGrid.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

import { computed, ref } from "vue"
const id = String(useRoute().params.id)
const { data, error } = await useEvent(id)
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Etkinlik bulunamadı', fatal: true })
const event = computed(() => data.value!.data)
const similar = await useSimilarEvents(id)
const sessionId = ref(event.value.sessions[0]?.id ?? '')
const session = computed(() => event.value.sessions.find((s) => s.id === sessionId.value))
const open = computed(() => !['sold_out', 'coming_soon', 'cancelled'].includes(event.value.status))
const qty = ref<Record<string, number>>({})
const chosen = computed(() => (session.value?.ticketCategories ?? []).filter((c) => (qty.value[c.id] ?? 0) > 0))
const { addToCart } = useCart()
const fmt = (d: string) => new Date(d).toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Istanbul' })

function pick(s: string) { sessionId.value = s; qty.value = {} }
function add() {
  for (const c of chosen.value) {
    addToCart({ eventId: event.value.id, sessionId: sessionId.value, ticketCategoryId: c.id, title: event.value.title, imageUrl: event.value.imageUrl, unitPrice: c.price, quantity: qty.value[c.id]! })
  }
  qty.value = {}
}
useSeoMeta({ title: () => `${event.value.title} – Biletix Klon`, description: () => event.value.description.slice(0, 160), ogImage: () => event.value.imageUrl })
</script>

<template>
  <div class="detail">
    <EventHero :event="event" />
    <p>{{ event.description }}</p>
    <section v-if="open && session">
      <h2>Bilet seçimi</h2>
      <div class="detail__row">
        <BaseButton v-for="s in event.sessions" :key="s.id" size="sm" :variant="s.id === sessionId ? 'primary' : 'outline'" @click="pick(s.id)">{{ fmt(s.startsAt) }}</BaseButton>
      </div>
      <TicketCategoryRow v-for="c in session.ticketCategories" :key="c.id" v-model="qty[c.id]" :category="c" />
      <div class="detail__row">
        <BaseButton :disabled="!chosen.length" @click="add">Sepete ekle</BaseButton>
        <BaseButton variant="outline" :to="`/seat-selection/${id}?sessionId=${sessionId}`">Koltuk seç</BaseButton>
      </div>
    </section>
    <ReviewList :event-id="event.id" />
    <section v-if="similar.data.value?.data.length">
      <h2>Benzer etkinlikler</h2>
      <EventGrid :events="similar.data.value.data" />
    </section>
  </div>
</template>

<style scoped>
.detail { display: grid; gap: 24px; }
.detail__row { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
</style>
