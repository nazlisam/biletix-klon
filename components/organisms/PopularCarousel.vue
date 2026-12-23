<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import EventCard from '~/components/molecules/EventCard.vue'
import { useFavoriteToggle } from '~/composables/useFavoriteToggle'
import type { EventListItem } from '~/types'

const props = defineProps<{ title: string; events: EventListItem[] }>()
const { toggleFavorite, isFavorite } = useFavoriteToggle()
const track = ref<HTMLElement | null>(null)
const page = ref(0)
const pages = ref(Math.max(1, Math.ceil(props.events.length / 5)))

function update() {
  const el = track.value
  if (!el?.clientWidth) return
  pages.value = Math.max(1, Math.ceil((el.scrollWidth - 20) / el.clientWidth))
  page.value = Math.min(pages.value - 1, Math.round(el.scrollLeft / el.clientWidth))
}
const go = (i: number) => track.value?.scrollTo({ left: i * (track.value.clientWidth + 16), behavior: 'smooth' })
onMounted(update)
watch(() => props.events, () => nextTick(update))
</script>

<template>
  <section :aria-label="title">
    <header class="pop__head">
      <h2>{{ title }}</h2>
      <div class="pop__nav">
        <button type="button" aria-label="Önceki" :disabled="page === 0" @click="go(page - 1)">‹</button>
        <span>{{ page + 1 }}/{{ pages }}</span>
        <button type="button" aria-label="Sonraki" :disabled="page >= pages - 1" @click="go(page + 1)">›</button>
      </div>
    </header>
    <div ref="track" class="pop__track" @scroll.passive="update">
      <EventCard popular v-for="e in events" :key="e.id" class="pop__card" :event="e" :is-favorite="isFavorite(e.id)" @toggle-favorite="toggleFavorite" />
    </div>
  </section>
</template>

<style scoped>
.pop__head { display: flex; align-items: center; justify-content: space-between; }
.pop__head h2 { margin: 0 0 12px; font-size: 1.5rem; }
.pop__nav { display: flex; align-items: center; gap: 8px; }
.pop__nav button { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--color-primary); background: #fff; color: var(--color-primary); font-size: 1.25rem; line-height: 1; cursor: pointer; }
.pop__nav button:disabled { opacity: 0.35; cursor: default; }
.pop__track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 64px) / 5); gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.pop__card { scroll-snap-align: start; }
.pop__card :deep(.card__quick), .pop__card :deep(.card__fav) { display: none; }
@media (max-width: 860px) { .pop__track { grid-auto-columns: calc((100% - 16px) / 2); } }
</style>
