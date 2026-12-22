<script setup lang="ts">
import EventGrid from '~/components/organisms/EventGrid.vue'
import type { ApiResponse, Venue, EventListItem } from '~/types'
const { public: { apiBase } } = useRuntimeConfig()
const slug = String(useRoute().params.slug)
const { data, error } = await useFetch<ApiResponse<{ venue: Venue; events: EventListItem[] }>>(`${apiBase}/venues/${slug}`)
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Sayfa bulunamadı', fatal: true })
const item = data.value.data.venue
const events = data.value.data.events
useSeoMeta({ title: item.name, description: item.description, ogImage: item.imageUrl })
</script>

<template>
  <div class="page">
<h1>{{ item.name }}</h1>
<p>{{ item.description }}</p>
<EventGrid :events="events" />
  </div>
</template>
