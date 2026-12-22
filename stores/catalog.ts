import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ApiResponse, Category } from '~/types'

// Herkese açık katalog verisinin önbelleği (Express API).
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const cities = ref<string[]>([])

  async function fetchCategories(force = false) {
    if (categories.value.length && !force) return
    const { public: { apiBase } } = useRuntimeConfig()
    const res = await $fetch<ApiResponse<Category[]>>(`${apiBase}/categories`)
    categories.value = res.data
  }

  async function fetchCities(force = false) {
    if (cities.value.length && !force) return
    const { public: { apiBase } } = useRuntimeConfig()
    const res = await $fetch<ApiResponse<string[]>>(`${apiBase}/cities`)
    cities.value = res.data
  }

  return { categories, cities, fetchCategories, fetchCities }
})
