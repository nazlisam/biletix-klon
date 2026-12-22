import { computed } from 'vue'
import type { EventQuery } from '~/types'

const SORTS = ['date', 'price_asc', 'price_desc', 'popular'] as const

const asString = (v: unknown): string | undefined => (typeof v === 'string' && v !== '' ? v : undefined)
const asNumber = (v: unknown): number | undefined => {
  const n = Number(asString(v))
  return Number.isFinite(n) && asString(v) !== undefined ? n : undefined
}

// Filtre durumu URL'de tutulur (paylaşılabilir, SSR uyumlu)
export function useEventFilters() {
  const route = useRoute()
  const router = useRouter()

  const filters = computed<EventQuery>(() => {
    const q = route.query
    const sort = SORTS.find((s) => s === q.sort)
    return {
      q: asString(q.q), category: asString(q.category), city: asString(q.city), venue: asString(q.venue),
      dateFrom: asString(q.dateFrom), dateTo: asString(q.dateTo),
      minPrice: asNumber(q.minPrice), maxPrice: asNumber(q.maxPrice),
      sort: sort ?? 'date', page: asNumber(q.page) ?? 1, limit: 12
    }
  })

  function setFilters(patch: Partial<EventQuery>) {
    const merged: EventQuery = { ...filters.value, ...patch }
    if (!('page' in patch)) merged.page = 1 // filtre değişince 1. sayfaya dön
    const query: Record<string, string> = {}
    for (const [k, v] of Object.entries(merged)) {
      if (k === 'limit' || v === undefined || v === '') continue
      if (k === 'page' && v === 1) continue
      if (k === 'sort' && v === 'date') continue // varsayılan sıralama URL'yi kirletmesin
      query[k] = String(v)
    }
    return router.replace({ query })
  }

  const reset = () => router.replace({ query: {} })

  const activeCount = computed(() => {
    const { q, category, city, venue, dateFrom, dateTo, minPrice, maxPrice } = filters.value
    return [q, category, city, venue, dateFrom, dateTo, minPrice, maxPrice].filter((v) => v !== undefined).length
  })

  return { filters, setFilters, reset, activeCount }
}
