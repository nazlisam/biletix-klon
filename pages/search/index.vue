<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import EventGrid from '~/components/organisms/EventGrid.vue'
import FilterDrawer from '~/components/organisms/FilterDrawer.vue'
import FilterSidebar from '~/components/organisms/FilterSidebar.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import SortSelect from '~/components/molecules/SortSelect.vue'
import type { EventQuery } from '~/types'
const { filters, setFilters } = useEventFilters()
const list = await useSearchResults(filters)
const ui = useUiStore()
useSeoMeta({ title: 'Arama – Biletix Klon', description: 'Arama sayfası', ogTitle: 'Arama' })
</script>

<template>
  <div class="page">
<h1>Arama sonuçları <small v-if="filters.q">“{{ filters.q }}”</small></h1>
<div class="row"><BaseButton variant="outline" size="sm" @click="ui.openDrawer('filter')">Filtrele</BaseButton><SortSelect :model-value="filters.sort ?? 'date'" @update:model-value="setFilters({ sort: $event as EventQuery['sort'] })" /></div>
<div class="split"><FilterSidebar class="side" /><div><EventGrid :events="list.data.value?.data ?? []" :loading="list.pending.value" :error="!!list.error.value" @retry="list.refresh()" />
<Pagination v-if="list.data.value" :page="list.data.value.meta.page" :total-pages="list.data.value.meta.totalPages" @change="setFilters({ page: $event })" /></div></div>
<FilterDrawer />
  </div>
</template>
