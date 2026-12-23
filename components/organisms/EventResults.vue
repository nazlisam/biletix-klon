<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import SortSelect from '~/components/molecules/SortSelect.vue'
import EventGrid from '~/components/organisms/EventGrid.vue'
import FilterDrawer from '~/components/organisms/FilterDrawer.vue'
import FilterSidebar from '~/components/organisms/FilterSidebar.vue'
import type { EventListItem, EventQuery } from '~/types'

defineProps<{ title: string; events: EventListItem[]; loading?: boolean; error?: boolean; page: number; totalPages: number; currentCategory?: string }>()
const emit = defineEmits<{ retry: [] }>()

const ui = useUiStore()
const { filters, setFilters } = useEventFilters()
const view = ref<'grid' | 'list'>('grid')
</script>

<template>
  <div class="results">
    <Breadcrumb :items="[{ label: 'Anasayfa', to: '/' }, { label: title }]" />
    <div class="results__layout">
      <FilterSidebar class="results__side" :current-category="currentCategory" />
      <div>
        <header class="results__head">
          <h1 class="results__title">{{ title }}</h1>
          <BaseButton class="results__filter" variant="outline" size="sm" @click="ui.openDrawer('filter')">Filtrele</BaseButton>
          <SortSelect :model-value="filters.sort ?? 'date'" @update:model-value="setFilters({ sort: $event as EventQuery['sort'] })" />
          <BaseButton size="sm" :variant="view === 'list' ? 'outline' : 'ghost'" aria-label="Liste görünümü" :aria-pressed="view === 'list'" @click="view = 'list'">☰</BaseButton>
          <BaseButton size="sm" :variant="view === 'grid' ? 'outline' : 'ghost'" aria-label="Izgara görünümü" :aria-pressed="view === 'grid'" @click="view = 'grid'">▦</BaseButton>
        </header>
        <EventGrid :events="events" :layout="view" :loading="loading" :error="error" @retry="emit('retry')" />
        <Pagination class="results__pager" :page="page" :total-pages="totalPages" @change="setFilters({ page: $event })" />
      </div>
    </div>
    <FilterDrawer :current-category="currentCategory" />
  </div>
</template>

<style scoped>
.results { padding-block: 12px; }
.results__layout { display: grid; grid-template-columns: 200px 1fr; gap: 20px; align-items: start; margin-top: 16px; }
.results__side { padding: 0 12px; border-radius: var(--radius); box-shadow: var(--shadow); }
.results__head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 16px; }
.results__title { margin: 0 auto 0 0; font-size: 1rem; font-weight: 500; }
.results__filter { display: none; }
.results__pager { margin-top: 24px; }
@media (max-width: 860px) {
  .results__layout { grid-template-columns: 1fr; }
  .results__side { display: none; }
  .results__filter { display: inline-flex; }
}
</style>
