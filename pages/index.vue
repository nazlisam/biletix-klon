<script setup lang="ts">
import EventGrid from '~/components/organisms/EventGrid.vue'
import HeroCarousel from '~/components/organisms/HeroCarousel.vue'
import type { ApiResponse, Banner } from '~/types'

const { public: { apiBase } } = useRuntimeConfig()

useSeoMeta({
  title: 'Biletix Klon – Konser, Tiyatro, Spor ve Daha Fazlası',
  description: 'Konser, tiyatro, stand-up ve spor etkinliklerinin biletlerini keşfedin.',
  ogTitle: 'Biletix Klon',
  ogDescription: 'Etkinlik biletlerini keşfedin.'
})

const { data: banners } = await useFetch<ApiResponse<Banner[]>>(`${apiBase}/banners`)
const upcoming = await useEventList({ sort: 'date', limit: 8 })
const popular = await useEventList({ sort: 'popular', limit: 8 })
</script>

<template>
  <div class="home">
    <HeroCarousel :banners="banners?.data ?? []" />

    <section aria-labelledby="upcoming">
      <h2 id="upcoming" class="home__title">Yaklaşan etkinlikler</h2>
      <EventGrid :events="upcoming.data.value?.data ?? []" :loading="upcoming.pending.value" :error="!!upcoming.error.value" @retry="upcoming.refresh()" />
    </section>

    <section aria-labelledby="popular">
      <h2 id="popular" class="home__title">Popüler etkinlikler</h2>
      <EventGrid :events="popular.data.value?.data ?? []" :loading="popular.pending.value" :error="!!popular.error.value" @retry="popular.refresh()" />
    </section>
  </div>
</template>

<style scoped>
.home { display: flex; flex-direction: column; gap: 40px; }
.home__title { margin: 0 0 16px; font-size: 1.5rem; }
</style>
