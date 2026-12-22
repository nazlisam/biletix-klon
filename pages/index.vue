<script setup lang="ts">
import BrowseList from '~/components/organisms/BrowseList.vue'
import DiscoverBar from '~/components/organisms/DiscoverBar.vue'
import EventGrid from '~/components/organisms/EventGrid.vue'
import HeroCarousel from '~/components/organisms/HeroCarousel.vue'
import { computed, ref } from 'vue'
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
const popular = await useEventList({ sort: 'popular', limit: 5 })
const tabs = [{ slug: 'muzik', label: 'Müzik' }, { slug: 'tiyatro', label: 'Sahne' }, { slug: 'spor', label: 'Spor' }, { slug: 'aile-ve-cocuk', label: 'Aile' }, { slug: 'festival', label: 'Diğer' }]
const tab = ref('muzik')
const browse = await useEventList(computed(() => ({ category: tab.value, limit: 9 })))
</script>

<template>
  <div class="home">
    <DiscoverBar />
    <HeroCarousel :banners="banners?.data ?? []" />

    <section aria-labelledby="popular">
      <h2 id="popular" class="home__title">Popüler Etkinlikler</h2>
      <EventGrid :events="popular.data.value?.data ?? []" :loading="popular.pending.value" :error="!!popular.error.value" @retry="popular.refresh()" />
    </section>

    <section aria-labelledby="browse">
      <h2 id="browse" class="home__title">Etkinliklere Göz Atın</h2>
      <BrowseList :events="browse.data.value?.data ?? []" :tabs="tabs" :active="tab" @select="tab = $event" />
    </section>

    <section aria-labelledby="upcoming">
      <h2 id="upcoming" class="home__title">Yaklaşan Etkinlikler</h2>
      <EventGrid :events="upcoming.data.value?.data ?? []" :loading="upcoming.pending.value" :error="!!upcoming.error.value" @retry="upcoming.refresh()" />
    </section>
  </div>
</template>

<style scoped>
.home { display: flex; flex-direction: column; gap: 32px; }
.home__title { margin: 0 0 16px; font-size: 1.5rem; }
</style>
