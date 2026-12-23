import { computed } from 'vue'
import type { ApiResponse, EventQuery, FacetOption } from '~/types'

// Filtre panelindeki şehir ve mekan sayıları
export function useFacets(query: () => EventQuery) {
  const { public: { apiBase } } = useRuntimeConfig()
  const params = computed(query)
  return useAsyncData('facets',
    () => $fetch<ApiResponse<{ cities: FacetOption[]; venues: FacetOption[] }>>(`${apiBase}/events/facets`, { query: params.value }),
    { watch: [params] })
}
