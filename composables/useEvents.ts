import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import type { ApiResponse, Event, EventListItem, EventQuery, PaginatedResponse } from '~/types'

// Express API'den etkinlik verisi (SSR uyumlu: useFetch)
export function useEventList(query: MaybeRefOrGetter<EventQuery>) {
  const { public: { apiBase } } = useRuntimeConfig()
  return useFetch<PaginatedResponse<EventListItem>>(`${apiBase}/events`, {
    query: computed(() => toValue(query))
  })
}

export function useEvent(id: MaybeRefOrGetter<string>) {
  const { public: { apiBase } } = useRuntimeConfig()
  return useFetch<ApiResponse<Event>>(() => `${apiBase}/events/${toValue(id)}`)
}

export function useSimilarEvents(id: MaybeRefOrGetter<string>, limit = 4) {
  const { public: { apiBase } } = useRuntimeConfig()
  return useFetch<ApiResponse<EventListItem[]>>(() => `${apiBase}/events/${toValue(id)}/similar`, { query: { limit } })
}

export function useSearchResults(query: MaybeRefOrGetter<EventQuery>) {
  const { public: { apiBase } } = useRuntimeConfig()
  // /search arama kelimesi ister; yalnızca filtre seçildiyse /events kullanılır
  return useFetch<PaginatedResponse<EventListItem>>(() => `${apiBase}/${toValue(query).q ? 'search' : 'events'}`, {
    query: computed(() => toValue(query))
  })
}