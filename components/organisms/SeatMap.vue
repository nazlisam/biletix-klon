<script setup lang="ts">
import { computed } from 'vue'
import type { Seat } from '~/types'

const props = defineProps<{ seats: Seat[] }>()
const emit = defineEmits<{ toggle: [seatId: string] }>()

// blok → sıra → koltuklar
const sections = computed(() => {
  const map = new Map<string, Map<string, Seat[]>>()
  for (const s of props.seats) {
    if (!map.has(s.section)) map.set(s.section, new Map())
    const rows = map.get(s.section)!
    if (!rows.has(s.row)) rows.set(s.row, [])
    rows.get(s.row)!.push(s)
  }
  return [...map.entries()].map(([name, rows]) => ({
    name,
    rows: [...rows.entries()].map(([row, seats]) => ({ row, seats: seats.sort((a, b) => a.number - b.number) }))
  }))
})

const STATUS_TEXT = { available: 'boş', taken: 'dolu', selected: 'seçili' } as const
const label = (s: Seat) => `Blok ${s.section}, sıra ${s.row}, koltuk ${s.number}, ${STATUS_TEXT[s.status]}`
</script>

<template>
  <div class="map">
    <div class="map__stage" aria-hidden="true">SAHNE</div>
    <div v-for="sec in sections" :key="sec.name" class="map__section" role="group" :aria-label="`Blok ${sec.name}`">
      <h3 class="map__title">Blok {{ sec.name }}</h3>
      <div v-for="r in sec.rows" :key="r.row" class="map__row">
        <span class="map__rowlabel" aria-hidden="true">{{ r.row }}</span>
        <button
          v-for="s in r.seats"
          :key="s.id"
          type="button"
          class="seat"
          :class="`seat--${s.status}`"
          :disabled="s.status === 'taken'"
          :aria-label="label(s)"
          :aria-pressed="s.status === 'selected'"
          @click="emit('toggle', s.id)"
        >{{ s.number }}</button>
      </div>
    </div>
    <ul class="map__legend" aria-label="Gösterge">
      <li><span class="seat seat--available" /> Boş</li>
      <li><span class="seat seat--selected" /> Seçili</li>
      <li><span class="seat seat--taken" /> Dolu</li>
    </ul>
  </div>
</template>

<style scoped>
.map { display: flex; flex-direction: column; gap: 16px; align-items: center; overflow-x: auto; }
.map__stage { width: 70%; padding: 8px; text-align: center; font-weight: 700; letter-spacing: 0.2em; color: var(--color-muted); background: var(--color-surface); border-radius: 0 0 50% 50% / 0 0 100% 100%; }
.map__section { display: flex; flex-direction: column; gap: 4px; }
.map__title { margin: 0 0 4px; font-size: 0.875rem; color: var(--color-muted); text-align: center; }
.map__row { display: flex; align-items: center; gap: 4px; }
.map__rowlabel { width: 1.2em; font-size: 0.75rem; color: var(--color-muted); text-align: right; }
.seat { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; font-size: 0.6875rem; font-weight: 600; border: 1px solid var(--color-border); border-radius: 6px 6px 3px 3px; background: var(--color-bg); cursor: pointer; }
.seat--available:hover { border-color: var(--color-primary); }
.seat--selected { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
.seat--taken { background: var(--color-border); color: var(--color-muted); cursor: not-allowed; }
.seat:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.map__legend { display: flex; gap: 16px; margin: 0; padding: 0; list-style: none; font-size: 0.8125rem; }
.map__legend li { display: inline-flex; align-items: center; gap: 6px; }
.map__legend .seat { cursor: default; width: 18px; height: 18px; }
</style>
