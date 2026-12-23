<script setup lang="ts">
import EventResults from '~/components/organisms/EventResults.vue'
import { computed } from 'vue'
import type { ApiResponse, Category } from '~/types'

const route = useRoute()
const { public: { apiBase } } = useRuntimeConfig()
const slug = computed(() => String(route.params.slug))

const { filters } = useEventFilters()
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
  <EventResults :title="category?.data.name ?? 'Kategori'" :events="list.data.value?.data ?? []" :loading="list.pending.value" :error="!!list.error.value"
    :page="list.data.value?.meta.page ?? 1" :total-pages="list.data.value?.meta.totalPages ?? 1" :current-category="slug" @retry="list.refresh()" />
</template>
