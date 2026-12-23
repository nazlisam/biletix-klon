<script setup lang="ts">
import { reactive } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()
useAsyncData('catalog-discover', async () => {
  await Promise.all([catalog.fetchCategories(), catalog.fetchCities()])
  return true
})
const form = reactive({ city: '', days: '', category: '' })
const dates = [{ value: '', label: 'Tüm tarihler' }, { value: '1', label: 'Bugün' }, { value: '7', label: 'Bu hafta' }, { value: '14', label: 'Önümüzdeki 14 gün' }, { value: '30', label: 'Önümüzdeki 30 gün' }]

function discover() {
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  const range = form.days ? { dateFrom: iso(new Date()), dateTo: iso(new Date(Date.now() + (Number(form.days) - 1) * 86400000)) } : {}
  return navigateTo({ path: '/search', query: { ...(form.city ? { city: form.city } : {}), ...(form.category ? { category: form.category } : {}), ...range } })
}
</script>

<template>
  <div class="discover">
    <div class="discover__field">
      <BaseIcon name="map-pin" />
      <BaseSelect v-model="form.city" aria-label="Şehir" :options="[{ value: '', label: 'Şehir' }, ...catalog.cities.map((c) => ({ value: c, label: c }))]" />
    </div>
    <div class="discover__field">
      <BaseIcon name="calendar" />
      <BaseSelect v-model="form.days" aria-label="Tarih" :options="dates" />
    </div>
    <div class="discover__field">
      <BaseIcon name="menu" />
      <BaseSelect v-model="form.category" aria-label="Kategori" :options="[{ value: '', label: 'Tüm kategoriler' }, ...catalog.categories.map((c) => ({ value: c.slug, label: c.name }))]" />
    </div>
    <BaseButton @click="discover">Keşfet</BaseButton>
  </div>
</template>

<style scoped>
.discover { display: grid; grid-template-columns: repeat(3, 1fr) auto; gap: 8px; max-width: 1065px; width: 100%; margin: 0 auto; padding: 6px; background: #fff; border: 0; border-radius: var(--radius); }
@media (max-width: 700px) { .discover { grid-template-columns: 1fr; } }
.discover__field { display: flex; align-items: center; gap: 4px; padding-left: 14px; color: var(--color-primary); border-right: 1px solid var(--color-border); }
.discover__field :deep(*:has(select)), .discover__field :deep(select) { flex: 1; min-width: 0; }
.discover__field :deep(select) { border: 0; color: var(--color-text); }
@media (max-width: 700px) { .discover__field { border-right: 0; border-bottom: 1px solid var(--color-border); } }
</style>
