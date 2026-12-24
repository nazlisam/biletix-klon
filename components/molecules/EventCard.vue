<script setup lang="ts">
import { computed, resolveComponent } from 'vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import EventMeta from '~/components/molecules/EventMeta.vue'
import FavoriteButton from '~/components/molecules/FavoriteButton.vue'
import type { EventListItem, EventStatus } from '~/types'

const props = defineProps<{ event: EventListItem; isFavorite?: boolean; venueName?: string; listing?: boolean; popular?: boolean; row?: boolean }>()
const emit = defineEmits<{ 'toggle-favorite': [eventId: string]; 'quick-view': [eventId: string] }>()

const short = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul' }) : '')
const dates = computed(() => [...new Set([short(props.event.nextSessionAt), short(props.event.lastSessionAt)])].filter(Boolean).join(' - '))

const range = computed(() => {
  const f = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul' }) : '')
  return [...new Set([f(props.event.nextSessionAt), f(props.event.lastSessionAt)])].filter(Boolean).join(' - ')
})
const place = computed(() => props.event.venueLabel ?? [props.venueName ?? props.event.venueName, props.event.city].filter(Boolean).join(', '))
const lira = computed(() => `${props.event.minPrice.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}₺`)

const link = resolveComponent('NuxtLink')
const STATUS: Record<Exclude<EventStatus, 'on_sale'>, { label: string; variant: 'danger' | 'info' | 'warning' }> = {
  sold_out: { label: 'Tükendi', variant: 'danger' },
  coming_soon: { label: 'Yakında', variant: 'info' },
  cancelled: { label: 'İptal edildi', variant: 'warning' }
}
const status = computed(() => (props.event.status === 'on_sale' ? null : STATUS[props.event.status]))
</script>

<template>
  <article class="card" :class="{ 'card--listing': listing, 'card--popular': popular, 'card--row': row }">
    <div class="card__media">
      <BaseImage :src="event.imageUrl" :alt="event.title" :ratio="popular ? '16 / 9' : '16 / 10'" />
      <BaseBadge v-if="status" :variant="status.variant" class="card__status">{{ status.label }}</BaseBadge>
      <FavoriteButton class="card__fav" :active="!!isFavorite" @toggle="emit('toggle-favorite', event.id)" />
    </div>
    <div class="card__body">
      <h3 class="card__title">
        <component :is="link" :to="`/event/${event.id}`" class="card__link">{{ event.title }}</component>
      </h3>
      <ul v-if="popular" class="card__info">
        <li><BaseIcon name="map-pin" :size="16" />{{ place }}</li>
        <li><BaseIcon name="calendar" :size="16" />{{ range }}</li>
        <li v-if="!event.hidePrice && event.status === 'on_sale'" class="card__tag"><BaseIcon name="tag" :size="16" /><span><b>{{ lira }}</b>'den itibaren</span></li>
      </ul>
      <template v-else-if="listing">
        <p class="card__venue">{{ venueName ?? event.venueName }}</p>
        <p class="card__dates">{{ dates }}</p>
      </template>
      <EventMeta v-else :date="event.nextSessionAt" :venue="venueName" :city="event.city" />
      <p v-if="!listing && !popular && event.status === 'on_sale'" class="card__price">
        <span class="card__from">Başlangıç</span> <BasePrice :amount="event.minPrice" />
      </p>
      <BaseButton variant="outline" size="sm" class="card__quick" @click="emit('quick-view', event.id)">Hızlı bak</BaseButton>
    </div>
  </article>
</template>

<style scoped>
.card { position: relative; display: flex; flex-direction: column; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); overflow: hidden; transition: box-shadow 0.15s; }
.card:hover, .card:focus-within { box-shadow: var(--shadow); }
.card__media { position: relative; }
.card__status { position: absolute; left: 8px; top: 8px; }
.card__fav { position: absolute; right: 8px; top: 8px; z-index: 2; }
.card__body { display: flex; flex-direction: column; gap: 8px; padding: 12px; flex: 1; }
.card__title { margin: 0; font-size: 1rem; line-height: 1.3; }
.card__link::after { content: ''; position: absolute; inset: 0; z-index: 1; }
.card__link:focus-visible { outline: none; }
.card__link:focus-visible::after { box-shadow: inset var(--focus-ring); border-radius: var(--radius); }
.card__price { margin: 0; display: flex; align-items: baseline; gap: 6px; }
.card__from { font-size: 0.75rem; color: var(--color-muted); }
.card__quick { position: relative; z-index: 2; margin-top: auto; align-self: flex-start; }
.card { border: 0; box-shadow: none; background: transparent; }
.card__media { border-radius: var(--radius); overflow: hidden; }
.card__title { font-size: 0.95rem; }
.card__body { padding-inline: 4px; }
.card__price { color: var(--color-primary); }
.card.card--listing { padding: 0; border: 1px solid var(--color-border); }
.card--listing .card__media { border-radius: 0; }
.card--listing .card__body { padding: 10px; gap: 2px; }
.card--listing .card__title { font-size: 0.8125rem; min-height: 2.6em; margin-bottom: 8px; }
.card__venue { margin: 0; font-size: 0.75rem; font-weight: 600; }
.card__dates { margin: 0; font-size: 0.7rem; color: var(--color-muted); }
.card--listing .card__quick { position: absolute; right: 8px; bottom: 8px; opacity: 0; }
.card--listing:hover .card__quick, .card--listing .card__quick:focus-visible { opacity: 1; }
.card__info { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 0.875rem; }
.card__info li { display: flex; align-items: center; gap: 8px; }
.card__tag b, .card__tag :deep(svg) { color: var(--color-primary); }
.card__tag span { color: var(--color-muted); }
.card.card--popular { padding: 0; }
.card--popular .card__title { font-size: 1.05rem; font-weight: 600; }
.card--popular:hover .card__title { color: var(--color-primary); }
.card.card--row { display: grid; grid-template-columns: 145px 1fr; gap: 16px; align-items: start; box-shadow: none; }
.card--row .card__body { padding: 0; gap: 4px; }
.card--row .card__title { font-size: 0.95rem; font-weight: 500; }
.card--row .card__info { gap: 4px; font-size: 0.8125rem; }
.card--row .card__quick { display: none; }
.card--row .card__fav { right: 4px; top: 4px; padding: 2px; }
.card--popular .card__fav { padding: 4px; }
</style>
