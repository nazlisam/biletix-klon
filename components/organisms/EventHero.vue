<script setup lang="ts">
import { computed } from 'vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'
import EventMeta from '~/components/molecules/EventMeta.vue'
import FavoriteButton from '~/components/molecules/FavoriteButton.vue'
import { useFavoriteToggle } from '~/composables/useFavoriteToggle'
import type { Event } from '~/types'

const props = defineProps<{ event: Event; venueName?: string }>()
defineSlots<{ actions?(): unknown }>()

const { toggleFavorite, isFavorite } = useFavoriteToggle()
const nextDate = computed(() => props.event.sessions.map((s) => s.startsAt).sort()[0])
const statusBadge = computed(() => ({ sold_out: ['danger', 'Tükendi'], coming_soon: ['info', 'Yakında'], cancelled: ['warning', 'İptal edildi'] } as Record<string, [ 'danger' | 'info' | 'warning', string ]>)[props.event.status])
</script>

<template>
  <section class="hero">
    <div class="hero__media"><BaseImage :src="event.imageUrl" :alt="event.title" ratio="16 / 10" :lazy="false" /></div>
    <div class="hero__info">
      <div class="hero__top">
        <BaseBadge v-if="statusBadge" :variant="statusBadge[0]">{{ statusBadge[1] }}</BaseBadge>
        <BaseBadge v-if="event.ageLimit">{{ event.ageLimit }}+</BaseBadge>
        <FavoriteButton class="hero__fav" :active="isFavorite(event.id)" @toggle="toggleFavorite(event.id)" />
      </div>
      <h1 class="hero__title">{{ event.title }}</h1>
      <BaseRating :value="event.rating" :count="event.reviewCount" :size="18" />
      <EventMeta :date="nextDate" :venue="venueName" :city="event.city" />
      <p class="hero__desc">{{ event.description }}</p>
      <p v-if="event.status === 'on_sale'" class="hero__price"><span>Başlangıç fiyatı</span> <BasePrice :amount="event.minPrice" size="lg" /></p>
      <div v-if="event.tags.length" class="hero__tags"><BaseTag v-for="t in event.tags" :key="t" :label="t" /></div>
      <div class="hero__actions"><slot name="actions" /></div>
    </div>
  </section>
</template>

<style scoped>
.hero { display: grid; grid-template-columns: minmax(220px, 340px) 1fr; gap: 28px; }
.hero__info { display: flex; flex-direction: column; gap: 12px; }
.hero__top { display: flex; align-items: center; gap: 8px; }
.hero__fav { margin-left: auto; }
.hero__title { margin: 0; font-size: 1.875rem; line-height: 1.2; }
.hero__desc { margin: 0; color: var(--color-muted); }
.hero__price { display: flex; align-items: baseline; gap: 8px; margin: 0; }
.hero__price span { font-size: 0.875rem; color: var(--color-muted); }
.hero__tags { display: flex; flex-wrap: wrap; gap: 6px; }
.hero__actions { margin-top: 8px; }
@media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
</style>
