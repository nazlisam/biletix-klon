<script setup lang="ts">
import EventGrid from '~/components/organisms/EventGrid.vue'
import { computed, ref, watch } from 'vue'
import type { ApiResponse, Event, EventListItem } from '~/types'
definePageMeta({ layout: 'account', middleware: ['auth'] })
const { public: { apiBase } } = useRuntimeConfig()
const store = useFavoritesStore()
const all = ref<EventListItem[]>([])
const loading = ref(false)
const events = computed(() => all.value.filter((e) => store.has(e.id)))
watch(() => store.ids.join(), async () => {
  loading.value = true
  const res = await Promise.allSettled(store.ids.map((i) => $fetch<ApiResponse<Event>>(`${apiBase}/events/${i}`)))
  all.value = res.flatMap((r) => r.status === 'fulfilled' ? [{ ...r.value.data, nextSessionAt: r.value.data.sessions[0]?.startsAt ?? '' }] : [])
  loading.value = false
}, { immediate: true })
</script>

<template>
  <div class="page">
<h1>Takip Ettiklerim</h1>
<EventGrid :events="events" :loading="loading" empty-title="Henüz takip ettiğiniz etkinlik yok" />
  </div>
</template>
