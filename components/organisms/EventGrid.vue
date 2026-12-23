<script setup lang="ts">
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import EventCard from '~/components/molecules/EventCard.vue'
import { useFavoriteToggle } from '~/composables/useFavoriteToggle'
import { useUiStore } from '~/stores/ui'
import type { EventListItem } from '~/types'

withDefaults(
  defineProps<{
    events: EventListItem[]
    loading?: boolean
    error?: boolean
    venueNames?: Record<string, string>
    skeletonCount?: number
    layout?: 'default' | 'grid' | 'list'
    emptyTitle?: string
    emptyMessage?: string
  }>(),
  { layout: 'default', skeletonCount: 8, emptyTitle: 'Etkinlik bulunamadı', emptyMessage: 'Filtreleri değiştirip tekrar deneyin.' }
)
const emit = defineEmits<{ retry: [] }>()

const ui = useUiStore()
const { toggleFavorite, isFavorite } = useFavoriteToggle()
const quickView = (eventId: string) => ui.openModal('quick-preview', { eventId })
</script>

<template>
  <div class="grid" :class="`grid--${layout}`" :aria-busy="loading || undefined">
    <template v-if="loading">
      <div v-for="n in skeletonCount" :key="n" class="grid__skeleton" aria-hidden="true">
        <BaseSkeleton height="260px" />
        <BaseSkeleton width="80%" height="1.1rem" />
        <BaseSkeleton width="60%" height="0.9rem" />
      </div>
    </template>
    <ErrorState v-else-if="error" class="grid__state" @retry="emit('retry')" />
    <EmptyState v-else-if="!events.length" class="grid__state" :title="emptyTitle" :message="emptyMessage" />
    <EventCard
      v-for="e in events"
      v-else
      :key="e.id"
      :event="e"
      :is-favorite="isFavorite(e.id)"
      :venue-name="venueNames?.[e.venueId]"
      :listing="layout !== 'default'"
      @toggle-favorite="toggleFavorite"
      @quick-view="quickView"
    />
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; }
.grid__skeleton { display: flex; flex-direction: column; gap: 10px; }
.grid__state { grid-column: 1 / -1; }
.grid--grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.grid--list { grid-template-columns: 1fr; }
.grid--list :deep(.card--listing) { display: grid; grid-template-columns: 180px 1fr; }
@media (max-width: 700px) { .grid--grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .grid--list :deep(.card--listing) { grid-template-columns: 110px 1fr; } }
</style>
