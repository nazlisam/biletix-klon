<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'
import FormField from '~/components/molecules/FormField.vue'
import PriceRange from '~/components/molecules/PriceRange.vue'
import { useEventFilters } from '~/composables/useEventFilters'
import { useCatalogStore } from '~/stores/catalog'
import type { EventQuery } from '~/types'

const props = defineProps<{ hideCategory?: boolean }>()

const catalog = useCatalogStore()
const { filters, setFilters, reset, activeCount } = useEventFilters()

useAsyncData('catalog-filters', async () => {
  await Promise.all([catalog.fetchCategories(), catalog.fetchCities()])
  return true
})

const withAll = (opts: { value: string; label: string }[]) => [{ value: '', label: 'Tümü' }, ...opts]
const categoryOptions = computed(() => withAll(catalog.categories.map((c) => ({ value: c.slug, label: c.name }))))
const cityOptions = computed(() => withAll(catalog.cities.map((c) => ({ value: c, label: c }))))

// Tek bir filtre alanı için v-model köprüsü (boş değer = filtre yok)
const bind = (key: 'category' | 'city' | 'dateFrom' | 'dateTo') =>
  computed({
    get: () => filters.value[key] ?? '',
    set: (v: string | number) => { void setFilters({ [key]: v === '' ? undefined : String(v) } as Partial<EventQuery>) }
  })
const category = bind('category')
const city = bind('city')
const dateFrom = bind('dateFrom')
const dateTo = bind('dateTo')

const minPrice = ref(filters.value.minPrice)
const maxPrice = ref(filters.value.maxPrice)
watch(filters, (f) => { minPrice.value = f.minPrice; maxPrice.value = f.maxPrice })

const tags = computed(() => {
  const f = filters.value
  const out: { key: string; label: string; clear: Partial<EventQuery> }[] = []
  if (f.q) out.push({ key: 'q', label: `“${f.q}”`, clear: { q: undefined } })
  if (f.category && !props.hideCategory) out.push({ key: 'category', label: catalog.categories.find((c) => c.slug === f.category)?.name ?? f.category, clear: { category: undefined } })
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

    <FormField v-if="!hideCategory" label="Kategori" v-slot="{ id }">
      <BaseSelect :id="id" v-model="category" :options="categoryOptions" />
    </FormField>
    <FormField label="Şehir" v-slot="{ id }">
      <BaseSelect :id="id" v-model="city" :options="cityOptions" />
    </FormField>
    <FormField label="Başlangıç tarihi" v-slot="{ id }">
      <BaseInput :id="id" v-model="dateFrom" type="date" />
    </FormField>
    <FormField label="Bitiş tarihi" v-slot="{ id }">
      <BaseInput :id="id" v-model="dateTo" type="date" />
    </FormField>
    <fieldset class="filters__price">
      <legend>Fiyat aralığı (TL)</legend>
      <PriceRange v-model:min="minPrice" v-model:max="maxPrice" @apply="setFilters({ minPrice: $event.min, maxPrice: $event.max })" />
    </fieldset>

    <BaseButton v-if="activeCount" variant="ghost" @click="reset">Filtreleri temizle ({{ activeCount }})</BaseButton>
  </aside>
</template>

<style scoped>
.filters { display: flex; flex-direction: column; gap: 16px; }
.filters__tags { display: flex; flex-wrap: wrap; gap: 6px; }
.filters__price { margin: 0; padding: 0; border: 0; }
.filters__price legend { padding: 0; margin-bottom: 6px; font-size: 0.875rem; font-weight: 600; }
</style>
