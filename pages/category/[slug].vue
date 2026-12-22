<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import EventGrid from '~/components/organisms/EventGrid.vue'
import FilterDrawer from '~/components/organisms/FilterDrawer.vue'
import FilterSidebar from '~/components/organisms/FilterSidebar.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import SortSelect from '~/components/molecules/SortSelect.vue'
import { computed } from 'vue'
import type { ApiResponse, Category, EventQuery } from '~/types'

const route = useRoute()
const { public: { apiBase } } = useRuntimeConfig()
const ui = useUiStore()
const slug = computed(() => String(route.params.slug))

const { filters, setFilters, activeCount } = useEventFilters()
// Kategori her zaman URL parametresinden gelir (filtre panelinde gösterilmez)
const query = computed(() => ({ ...filters.value, category: slug.value }))

const { data: category, error: categoryError } = await useFetch<ApiResponse<Category>>(() => `${apiBase}/categories/${slug.value}`)
if (categoryError.value) {
  throw createError({ statusCode: 404, statusMessage: 'Kategori bulunamadı', fatal: true })
}

const list = await useEventList(query)

useSeoMeta({
  title: () => `${category.value?.data.name ?? 'Kategori'} Etkinlikleri – Biletix Klon`,
  description: () => `${category.value?.data.name ?? ''} kategorisindeki etkinlikleri ve biletleri keşfedin.`,
  ogTitle: () => `${category.value?.data.name ?? 'Kategori'} Etkinlikleri`
})
</script>

<template>
  <div>
    <Breadcrumb :items="[{ label: 'Ana sayfa', to: '/' }, { label: category?.data.name ?? 'Kategori' }]" />
    <header class="cat__head">
      <h1 class="cat__title">{{ category?.data.name }}</h1>
      <span class="cat__count">{{ list.data.value?.meta.total ?? 0 }} etkinlik</span>
      <BaseButton class="cat__filterbtn" variant="outline" size="sm" @click="ui.openDrawer('filter')">
        <BaseIcon name="filter" :size="16" /> Filtrele<template v-if="activeCount"> ({{ activeCount }})</template>
      </BaseButton>
      <SortSelect class="cat__sort" :model-value="filters.sort ?? 'date'" @update:model-value="setFilters({ sort: $event as EventQuery['sort'] })" />
    </header>

    <div class="cat__layout">
      <FilterSidebar class="cat__sidebar" hide-category />
      <div class="cat__content">
        <EventGrid :events="list.data.value?.data ?? []" :loading="list.pending.value" :error="!!list.error.value" @retry="list.refresh()" />
        <Pagination v-if="list.data.value" class="cat__pager" :page="list.data.value.meta.page" :total-pages="list.data.value.meta.totalPages" @change="setFilters({ page: $event })" />
      </div>
    </div>
    <FilterDrawer hide-category />
  </div>
</template>

<style scoped>
.cat__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px; margin: 16px 0 24px; }
.cat__title { margin: 0; font-size: 1.75rem; }
.cat__count { color: var(--color-muted); }
.cat__sort { margin-left: auto; }
.cat__filterbtn { display: none; align-self: center; }
.cat__layout { display: grid; grid-template-columns: 260px 1fr; gap: 24px; align-items: start; }
.cat__pager { margin-top: 32px; }
@media (max-width: 860px) {
  .cat__layout { grid-template-columns: 1fr; }
  .cat__sidebar { display: none; }
  .cat__filterbtn { display: inline-flex; }
}
</style>
