<script setup lang="ts">
import EventGrid from '~/components/organisms/EventGrid.vue'
import type { ApiResponse, Campaign, EventListItem } from '~/types'
const { public: { apiBase } } = useRuntimeConfig()
const slug = String(useRoute().params.slug)
const { data, error } = await useFetch<ApiResponse<{ campaign: Campaign; events: EventListItem[] }>>(`${apiBase}/campaigns/${slug}`)
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Sayfa bulunamadı', fatal: true })
const item = data.value.data.campaign
const events = data.value.data.events
useSeoMeta({ title: item.title, description: item.description, ogImage: item.imageUrl })
</script>

<template>
  <div class="page">
<h1>{{ item.title }}</h1>
<p>{{ item.description }}</p>
<EventGrid :events="events" />
  </div>
</template>
