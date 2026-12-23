<script setup lang="ts">
import BrowseList from '~/components/organisms/BrowseList.vue'
import DiscoverBar from '~/components/organisms/DiscoverBar.vue'
import HeroCarousel from '~/components/organisms/HeroCarousel.vue'
import { computed, ref } from 'vue'
import PopularCarousel from '~/components/organisms/PopularCarousel.vue'
import type { ApiResponse, Banner } from '~/types'

const { public: { apiBase } } = useRuntimeConfig()

useSeoMeta({
  title: 'Biletix Klon – Konser, Tiyatro, Spor ve Daha Fazlası',
  description: 'Konser, tiyatro, stand-up ve spor etkinliklerinin biletlerini keşfedin.',
  ogTitle: 'Biletix Klon',
  ogDescription: 'Etkinlik biletlerini keşfedin.'
})

const { data: banners } = await useFetch<ApiResponse<Banner[]>>(`${apiBase}/banners`)
const popular = await useEventList({ sort: 'popular', limit: 10 })
const fresh = await useEventList({ sort: 'popular', limit: 10, page: 2 })
const tabs = [{ slug: 'muzik,klasik-muzik-ve-opera', label: 'Müzik' }, { slug: 'tiyatro,stand-up,dans', label: 'Sahne' }, { slug: 'spor', label: 'Spor' }, { slug: 'aile-ve-cocuk', label: 'Aile' }, { slug: 'festival,sanat-ve-sergi,eglence', label: 'Diğer' }]
const browseTab = ref(tabs[0]!.slug)
const soonTab = ref(tabs[0]!.slug)
const today = new Date().toISOString().slice(0, 10)
const browse = await useEventList(computed(() => ({ category: browseTab.value, sort: 'featured', limit: 30 })))
const soon = await useEventList(computed(() => ({ category: soonTab.value, sort: 'date', dateFrom: today, limit: 24 })))
</script>

<template>
  <div class="home">
    <div class="home__top">
      <div class="home__discover"><DiscoverBar /></div>
      <HeroCarousel :banners="banners?.data ?? []" />
    </div>

    <PopularCarousel title="Popüler Etkinlikler" :events="popular.data.value?.data ?? []" />

    <section aria-labelledby="browse">
      <h2 id="browse" class="home__title">Etkinliklere Göz Atın</h2>
      <BrowseList :events="browse.data.value?.data ?? []" :tabs="tabs" :active="browseTab" @select="browseTab = $event" />
    </section>

    <PopularCarousel title="Yeni Satışta" :events="fresh.data.value?.data ?? []" />

    <section aria-labelledby="soon">
      <h2 id="soon" class="home__title">24 Saat İçinde Başlayacaklar</h2>
      <BrowseList :events="soon.data.value?.data ?? []" :tabs="tabs" :active="soonTab" :per-page="12" @select="soonTab = $event" />
    </section>
  </div>
</template>

<style scoped>
.home { --side: clamp(16px, 3.3vw, 63px); display: flex; flex-direction: column; gap: 32px; width: 100vw; margin: -24px 0 0 calc(50% - 50vw); padding-inline: var(--side); }
.home__top { margin-inline: calc(-1 * var(--side)); }
.home__discover { padding: 6px 16px 12px; background: var(--color-primary); }
.home__title { margin: 0 0 16px; font-size: 1.5rem; }
</style>
