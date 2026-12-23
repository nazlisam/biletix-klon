<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FilterCheckList from '~/components/molecules/FilterCheckList.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'
import PriceRange from '~/components/molecules/PriceRange.vue'
import { useFacets } from '~/composables/useFacets'
import { useEventFilters } from '~/composables/useEventFilters'
import { useCatalogStore } from '~/stores/catalog'
import type { EventQuery } from '~/types'

const props = defineProps<{ currentCategory?: string }>()

const catalog = useCatalogStore()
const { filters, setFilters, reset, activeCount } = useEventFilters()

useAsyncData('catalog-filters', async () => {
  await Promise.all([catalog.fetchCategories(), catalog.fetchCities()])
  return true
})

const { data: facets } = useFacets(() => ({ q: filters.value.q, category: props.currentCategory ?? filters.value.category, dateFrom: filters.value.dateFrom, dateTo: filters.value.dateTo }))
const cities = computed(() => facets?.value?.data?.cities ?? catalog.cities.map((c) => ({ value: c, label: c })))
const venues = computed(() => facets?.value?.data?.venues ?? [])
const split = (v?: string) => (v ? v.split(',') : [])
const pick = (key: 'city' | 'venue', values: string[]) => setFilters({ [key]: values.join(',') || undefined })

const GROUPS = [
  { name: 'Sahne Sanatları', ids: ['cat-02', 'cat-03', 'cat-08', 'cat-09'] },
  { name: 'Aile', ids: ['cat-05', 'cat-10'] },
  { name: 'Müzik', ids: ['cat-01', 'cat-06'] },
  { name: 'Diğer', ids: ['cat-07'] },
  { name: 'Spor', ids: ['cat-04'] }
]
const groups = computed(() => GROUPS.map((g) => ({ name: g.name, items: catalog.categories.filter((c) => g.ids.includes(c.id)) })).filter((g) => g.items.length))
const selectedCategories = computed(() => split(props.currentCategory ?? filters.value.category))
const router = useRouter()
// Kategori sayfasında başka kategori seçilirse arama sayfasına çoklu seçimle geçilir
function toggleCategory(slug: string, on: boolean) {
  const next = on ? [...selectedCategories.value, slug] : selectedCategories.value.filter((v) => v !== slug)
  const category = next.join(',') || undefined
  if (!props.currentCategory) return setFilters({ category })
  return router.push({ path: '/search', query: category ? { category } : {} })
}

// Tek bir filtre alanı için v-model köprüsü (boş değer = filtre yok)
const bind = (key: 'category' | 'city' | 'dateFrom' | 'dateTo') =>
  computed({
    get: () => filters.value[key] ?? '',
    set: (v: string | number) => { void setFilters({ [key]: v === '' ? undefined : String(v) } as Partial<EventQuery>) }
  })
const dateFrom = bind('dateFrom')
const dateTo = bind('dateTo')

const minPrice = ref(filters.value.minPrice)
const maxPrice = ref(filters.value.maxPrice)
watch(filters, (f) => { minPrice.value = f.minPrice; maxPrice.value = f.maxPrice })

const tags = computed(() => {
  const f = filters.value
  const out: { key: string; label: string; clear: Partial<EventQuery> }[] = []
  if (f.q) out.push({ key: 'q', label: `“${f.q}”`, clear: { q: undefined } })
  if (f.category && !props.currentCategory) out.push({ key: 'category', label: catalog.categories.find((c) => c.slug === f.category)?.name ?? f.category, clear: { category: undefined } })
  if (f.city) out.push({ key: 'city', label: f.city, clear: { city: undefined } })
  if (f.dateFrom) out.push({ key: 'dateFrom', label: `${f.dateFrom} sonrası`, clear: { dateFrom: undefined } })
  if (f.dateTo) out.push({ key: 'dateTo', label: `${f.dateTo} öncesi`, clear: { dateTo: undefined } })
  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    out.push({ key: 'price', label: `${f.minPrice ?? 0} – ${f.maxPrice ?? '∞'} TL`, clear: { minPrice: undefined, maxPrice: undefined } })
  }
  return out
})
</script>

<template>
  <aside class="filters" aria-label="Filtreler">
    <div v-if="tags.length" class="filters__tags">
      <BaseTag v-for="t in tags" :key="t.key" :label="t.label" removable @remove="setFilters(t.clear)" />
    </div>

    <section class="filters__block">
      <h2 class="filters__title">Tarih</h2>
      <div class="filters__dates">
        <BaseInput v-model="dateFrom" type="date" aria-label="Başlangıç tarihi" />
        <BaseInput v-model="dateTo" type="date" aria-label="Bitiş tarihi" />
      </div>
    </section>
    <details class="filters__block" open>
      <summary class="filters__title">Şehir</summary>
      <FilterCheckList label="Şehir" :options="cities" :selected="split(filters.city)" @change="pick('city', $event)" />
    </details>
    <details class="filters__block" open>
      <summary class="filters__title">Mekan</summary>
      <FilterCheckList label="Mekan" :options="venues" :selected="split(filters.venue)" @change="pick('venue', $event)" />
    </details>
    <details class="filters__block" open>
      <summary class="filters__title">Kategori</summary>
      <details v-for="g in groups" :key="g.name" class="filters__group" :open="g.items.some((c) => selectedCategories.includes(c.slug))">
        <summary>{{ g.name }}</summary>
        <BaseCheckbox v-for="c in g.items" :key="c.id" class="filters__cat" :model-value="selectedCategories.includes(c.slug)" @update:model-value="toggleCategory(c.slug, $event)">{{ c.name }}</BaseCheckbox>
      </details>
    </details>
    <details class="filters__block">
      <summary class="filters__title">Fiyat (TL)</summary>
      <PriceRange v-model:min="minPrice" v-model:max="maxPrice" @apply="setFilters({ minPrice: $event.min, maxPrice: $event.max })" />
    </details>

    <BaseButton v-if="activeCount" variant="ghost" @click="reset">Filtreleri temizle ({{ activeCount }})</BaseButton>
  </aside>
</template>

<style scoped>
.filters { display: flex; flex-direction: column; gap: 4px; }
.filters__tags { display: flex; flex-wrap: wrap; gap: 6px; }
.filters__block { padding: 12px 0; border-bottom: 1px solid var(--color-border); }
.filters__title { margin: 0 0 10px; font-size: 0.9rem; font-weight: 600; cursor: pointer; }
.filters__dates { display: grid; gap: 8px; }
.filters__group { padding: 6px 0; font-size: 0.85rem; }
.filters__group summary { cursor: pointer; }
.filters__cat { display: flex; margin: 8px 0 0 8px; }
</style>
