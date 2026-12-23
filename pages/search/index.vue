<script setup lang="ts">
import EventResults from '~/components/organisms/EventResults.vue'
const { filters } = useEventFilters()
const list = await useSearchResults(filters)
useSeoMeta({ title: 'Arama – Biletix Klon', description: 'Arama sayfası', ogTitle: 'Arama' })
</script>

<template>
  <div class="page">
  <EventResults title="Arama Sonuçları" :events="list.data.value?.data ?? []" :loading="list.pending.value" :error="!!list.error.value"
    :page="list.data.value?.meta.page ?? 1" :total-pages="list.data.value?.meta.totalPages ?? 1" @retry="list.refresh()" />
  </div>
</template>
