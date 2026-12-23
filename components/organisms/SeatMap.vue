<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Seat, TicketCategory } from '~/types'

const props = defineProps<{
  seats: Seat[]
  categories?: TicketCategory[]
}>()

const emit = defineEmits<{ toggle: [seatId: string] }>()

type BlockKey =
  | 'ORKESTRA ÇİFT'
  | 'ORKESTRA ORTA'
  | 'ORKESTRA TEK'
  | '1 BALKON ÇİFT'
  | '1 BALKON ORTA'
  | '1 BALKON TEK'
  | '2 BALKON ÇİFT'
  | '2 BALKON ORTA'
  | '2 BALKON TEK'
  | 'GENEL GİRİŞ 1'

interface BlockDef {
  key: BlockKey
  labelLines: string[]
  priceRange: string
  match: (section: string) => boolean
}

const BLOCKS: BlockDef[] = [
  {
    key: 'ORKESTRA ÇİFT',
    labelLines: ['ORKESTRA', 'ÇİFT'],
    priceRange: 'En Düşük Fiyat: 7500.00₺\nEn Yüksek Fiyat: 10500.00₺',
    match: (s) => s.includes('ORKESTRA') && (s.includes('ÇİFT') || s.includes('SOL') || s.includes('C'))
  },
  {
    key: 'ORKESTRA ORTA',
    labelLines: ['ORKESTRA', 'ORTA'],
    priceRange: 'En Düşük Fiyat: 7500.00₺\nEn Yüksek Fiyat: 13500.00₺',
    match: (s) => s.includes('ORKESTRA') && (s.includes('ORTA') || s.includes('MERKEZ') || s.includes('B'))
  },
  {
    key: 'ORKESTRA TEK',
    labelLines: ['ORKESTRA', 'TEK'],
    priceRange: 'En Düşük Fiyat: 7500.00₺\nEn Yüksek Fiyat: 9500.00₺',
    match: (s) => s.includes('ORKESTRA') && (s.includes('TEK') || s.includes('SAĞ') || s.includes('A'))
  },
  {
    key: '1 BALKON ÇİFT',
    labelLines: ['1 BALKON', 'ÇİFT'],
    priceRange: 'En Düşük Fiyat: 5500.00₺\nEn Yüksek Fiyat: 9500.00₺',
    match: (s) => s.includes('1 BALKON') && (s.includes('ÇİFT') || s.includes('SOL'))
  },
  {
    key: '1 BALKON ORTA',
    labelLines: ['1 BALKON', 'ORTA'],
    priceRange: 'En Düşük Fiyat: 5500.00₺\nEn Yüksek Fiyat: 9500.00₺',
    match: (s) => s.includes('1 BALKON') && (s.includes('ORTA') || s.includes('MERKEZ'))
  },
  {
    key: '1 BALKON TEK',
    labelLines: ['1 BALKON', 'TEK'],
    priceRange: 'En Düşük Fiyat: 5500.00₺\nEn Yüksek Fiyat: 8500.00₺',
    match: (s) => s.includes('1 BALKON') && (s.includes('TEK') || s.includes('SAĞ'))
  },
  {
    key: '2 BALKON ÇİFT',
    labelLines: ['2 BALKON', 'ÇİFT'],
    priceRange: 'En Düşük Fiyat: 3500.00₺\nEn Yüksek Fiyat: 5500.00₺',
    match: (s) => s.includes('2 BALKON') && (s.includes('ÇİFT') || s.includes('SOL'))
  },
  {
    key: '2 BALKON ORTA',
    labelLines: ['2 BALKON', 'ORTA'],
    priceRange: 'En Düşük Fiyat: 3500.00₺\nEn Yüksek Fiyat: 5500.00₺',
    match: (s) => s.includes('2 BALKON') && (s.includes('ORTA') || s.includes('MERKEZ'))
  },
  {
    key: '2 BALKON TEK',
    labelLines: ['2 BALKON', 'TEK'],
    priceRange: 'En Düşük Fiyat: 3500.00₺\nEn Yüksek Fiyat: 5500.00₺',
    match: (s) => s.includes('2 BALKON') && (s.includes('TEK') || s.includes('SAĞ'))
  },
  {
    key: 'GENEL GİRİŞ 1',
    labelLines: ['GENEL', 'GİRİŞ 1'],
    priceRange: 'En Düşük Fiyat: 1850.00₺\nEn Yüksek Fiyat: 2500.00₺',
    match: (s) => s.includes('GENEL') || s.includes('AYAKTA')
  }
]

const mapRef = ref<HTMLElement | null>(null)
const zoom = ref(1)
const viewMode = ref<'blocks' | 'seats'>('blocks')
const activeBlock = ref<BlockKey>('ORKESTRA ORTA')
const hoveredBlock = ref<BlockDef | null>(null)
const hoveredSeat = ref<Seat | null>(null)
const pinnedSeatId = ref<string | null>(null)
const tooltipPos = ref<{ left: number; top: number } | null>(null)

const STATUS_TEXT = { available: 'boş', taken: 'dolu', selected: 'seçili' } as const
const seatLabel = (s: Seat) =>
  `Blok ${s.section}, sıra ${s.row}, koltuk ${s.number}, ${STATUS_TEXT[s.status]}`

const categoryPriceMap = computed(() => {
  const map = new Map<string, number>()
  for (const c of props.categories ?? []) map.set(c.id, c.price)
  return map
})

watch(
  () => props.seats,
  (list) => {
    const selected = list.filter((s) => s.status === 'selected')
    if (selected.length) {
      if (!pinnedSeatId.value || !selected.some((s) => s.id === pinnedSeatId.value)) {
        pinnedSeatId.value = selected[selected.length - 1]!.id
      }
    } else {
      pinnedSeatId.value = null
    }
  },
  { deep: true }
)

const activeSeatInfo = computed(() => {
  if (hoveredSeat.value) return hoveredSeat.value
  if (pinnedSeatId.value) {
    return props.seats.find((s) => s.id === pinnedSeatId.value) ?? null
  }
  return null
})

const activeSeatPrice = computed(() => {
  if (!activeSeatInfo.value) return null
  return categoryPriceMap.value.get(activeSeatInfo.value.ticketCategoryId) ?? null
})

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
    rows: [...rows.entries()].map(([row, seats]) => ({
      row,
      seats: seats.sort((a, b) => a.number - b.number)
    }))
  }))
})

const blockStats = computed(() => {
  const result = new Map<BlockKey, { total: number; available: number; minPrice: number | null; maxPrice: number | null }>()
  for (const b of BLOCKS) {
    result.set(b.key, { total: 0, available: 0, minPrice: null, maxPrice: null })
  }

  for (const s of props.seats) {
    const norm = s.section.toLocaleUpperCase('tr-TR')
    const def = BLOCKS.find((b) => b.match(norm)) ?? BLOCKS[1]!
    const stat = result.get(def.key)!
    stat.total += 1
    if (s.status === 'available') stat.available += 1
    const price = categoryPriceMap.value.get(s.ticketCategoryId)
    if (price != null) {
      stat.minPrice = stat.minPrice == null ? price : Math.min(stat.minPrice, price)
      stat.maxPrice = stat.maxPrice == null ? price : Math.max(stat.maxPrice, price)
    }
  }
  return result
})

const blockTooltipText = computed(() => {
  if (!hoveredBlock.value) return ''
  const stat = blockStats.value.get(hoveredBlock.value.key)
  if (stat && stat.minPrice != null && stat.maxPrice != null) {
    return `En Düşük Fiyat: ${stat.minPrice.toFixed(2)}₺\nEn Yüksek Fiyat: ${stat.maxPrice.toFixed(2)}₺`
  }
  return hoveredBlock.value.priceRange
})

function openBlock(key: BlockKey) {
  activeBlock.value = key
  viewMode.value = 'seats'
  hoveredBlock.value = null
}

function handleSeatEnter(seat: Seat, event: MouseEvent) {
  hoveredSeat.value = seat
  const host = mapRef.value
  const target = event.currentTarget as HTMLElement | null
  if (!host || !target) {
    tooltipPos.value = null
    return
  }

  const hostRect = host.getBoundingClientRect()
  const seatRect = target.getBoundingClientRect()
  const rawLeft = seatRect.left - hostRect.left + seatRect.width / 2
  const clampedLeft = Math.max(120, Math.min(hostRect.width - 120, rawLeft))
  const top = Math.max(12, seatRect.top - hostRect.top - 12)

  tooltipPos.value = { left: clampedLeft, top }
}

function handleSeatLeave() {
  hoveredSeat.value = null
  tooltipPos.value = null
}

function handleSeatClick(s: Seat) {
  if (s.status === 'taken') return
  pinnedSeatId.value = s.id
  emit('toggle', s.id)
}

function zoomIn() {
  zoom.value = Math.min(1.35, Number((zoom.value + 0.15).toFixed(2)))
}

function zoomOut() {
  zoom.value = Math.max(0.75, Number((zoom.value - 0.15).toFixed(2)))
}

function zoomReset() {
  zoom.value = 1
}
</script>

<template>
  <div ref="mapRef" class="venue-map">
    <div class="venue-map__controls" aria-label="Harita kontrolleri">
      <button type="button" class="ctrl-btn" @click="zoomIn" aria-label="Yakınlaştır">+</button>
      <button type="button" class="ctrl-btn" @click="zoomOut" aria-label="Uzaklaştır">−</button>
      <button
        type="button"
        class="ctrl-btn"
        @click="viewMode === 'seats' ? (viewMode = 'blocks') : zoomReset()"
        aria-label="Ana görünüm"
      >
        ⌂
      </button>
      <button
        v-if="viewMode === 'seats'"
        type="button"
        class="back-btn"
        @click="viewMode = 'blocks'"
      >
        ← Blok Planı ({{ activeBlock }})
      </button>
    </div>

    <div
      v-if="viewMode === 'seats' && hoveredSeat && tooltipPos"
      class="seat-popover"
      :style="{ left: `${tooltipPos.left}px`, top: `${tooltipPos.top}px` }"
      aria-live="polite"
    >
      <table>
        <thead>
          <tr>
            <th>Blok</th>
            <th>Sıra</th>
            <th>Koltuk</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ hoveredSeat.section }}</td>
            <td>{{ hoveredSeat.row }}</td>
            <td>{{ hoveredSeat.number }}</td>
          </tr>
        </tbody>
      </table>
      <div v-if="activeSeatPrice != null" class="seat-popover__price">
        <span>Seçilen Koltuk Ücreti:</span>
        <strong>{{ activeSeatPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) }}₺</strong>
      </div>
    </div>

    <div class="venue-map__stage-area" :style="{ transform: `scale(${zoom})` }">
      <template v-if="viewMode === 'blocks'">
        <div v-if="hoveredBlock" class="price-tooltip">
          {{ blockTooltipText }}
        </div>

        <svg viewBox="0 0 760 560" class="hall-svg" role="img" aria-label="Salon oturma planı">
          <rect x="275" y="18" width="210" height="72" rx="4" fill="#24272b" />
          <text x="380" y="63" text-anchor="middle" fill="#ffffff" font-size="28" font-weight="700" letter-spacing="3">
            SAHNE
          </text>

          <text x="235" y="148" text-anchor="end" fill="#6b7280" font-size="11" font-weight="600">C KAPISI</text>
          <text x="235" y="161" text-anchor="end" fill="#6b7280" font-size="10">(DOOR C)</text>
          <text x="525" y="148" text-anchor="start" fill="#6b7280" font-size="11" font-weight="600">A KAPISI</text>
          <text x="525" y="161" text-anchor="start" fill="#6b7280" font-size="10">(DOOR A)</text>

          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[0]!" @mouseleave="hoveredBlock = null" @click="openBlock('ORKESTRA ÇİFT')">
            <path d="M274 102 L329 102 L314 162 L329 240 L345 314 L274 282 Z" fill="#1652d8" />
            <text x="299" y="212" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">ORKESTRA</text>
            <text x="299" y="227" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">ÇİFT</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[1]!" @mouseleave="hoveredBlock = null" @click="openBlock('ORKESTRA ORTA')">
            <path d="M334 102 L426 102 L446 162 L431 240 L415 314 L345 314 L329 240 L314 162 Z" fill="#1652d8" />
            <text x="380" y="205" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">ORKESTRA</text>
            <text x="380" y="221" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">ORTA</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[2]!" @mouseleave="hoveredBlock = null" @click="openBlock('ORKESTRA TEK')">
            <path d="M431 102 L486 102 L486 282 L415 314 L431 240 L446 162 Z" fill="#a8a9ad" />
            <text x="461" y="212" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">ORKESTRA</text>
            <text x="461" y="227" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">TEK</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[3]!" @mouseleave="hoveredBlock = null" @click="openBlock('1 BALKON ÇİFT')">
            <path d="M274 316 Q304 334 334 344 L325 432 L274 416 Z" fill="#1652d8" />
            <text x="301" y="376" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">1 BALKON</text>
            <text x="301" y="390" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">ÇİFT</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[4]!" @mouseleave="hoveredBlock = null" @click="openBlock('1 BALKON ORTA')">
            <path d="M339 346 Q380 356 421 346 L435 432 L325 432 Z" fill="#1652d8" />
            <text x="380" y="392" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">1 BALKON</text>
            <text x="380" y="407" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">ORTA</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[5]!" @mouseleave="hoveredBlock = null" @click="openBlock('1 BALKON TEK')">
            <path d="M426 344 Q456 334 486 316 L486 416 L435 432 Z" fill="#a8a9ad" />
            <text x="459" y="376" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">1 BALKON</text>
            <text x="459" y="390" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">TEK</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[6]!" @mouseleave="hoveredBlock = null" @click="openBlock('2 BALKON ÇİFT')">
            <path d="M274 436 L334 452 L326 522 L274 504 Z" fill="#1652d8" />
            <text x="303" y="484" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">2 BALKON</text>
            <text x="303" y="497" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">ÇİFT</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[7]!" @mouseleave="hoveredBlock = null" @click="openBlock('2 BALKON ORTA')">
            <path d="M339 454 Q380 462 421 454 L434 522 L326 522 Z" fill="#a8a9ad" />
            <text x="380" y="494" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">2 BALKON</text>
            <text x="380" y="507" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">ORTA</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[8]!" @mouseleave="hoveredBlock = null" @click="openBlock('2 BALKON TEK')">
            <path d="M426 452 L486 436 L486 504 L434 522 Z" fill="#a8a9ad" />
            <text x="457" y="484" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">2 BALKON</text>
            <text x="457" y="497" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">TEK</text>
          </g>
          <g class="block-shape" @mouseenter="hoveredBlock = BLOCKS[9]!" @mouseleave="hoveredBlock = null" @click="openBlock('GENEL GİRİŞ 1')">
            <rect x="200" y="478" width="56" height="58" rx="12" fill="#8f9297" />
            <text x="228" y="503" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">GENEL</text>
            <text x="228" y="516" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">GİRİŞ 1</text>
          </g>
        </svg>
      </template>

      <div class="seat-detail" :class="{ 'is-hidden': viewMode === 'blocks' }">
        <div class="seat-detail__header">
          <span class="door-label">C KAPISI (DOOR C)</span>
          <div class="stage-bar">SAHNE — {{ activeBlock }}</div>
          <span class="door-label">A KAPISI (DOOR A)</span>
        </div>

        <div class="seat-sections">
          <div
            v-for="sec in sections"
            :key="sec.name"
            class="map__section"
            role="group"
            :aria-label="`Blok ${sec.name}`"
          >
            <h3 class="map__title">Blok {{ sec.name }}</h3>
            <div v-for="r in sec.rows" :key="r.row" class="seat-row">
              <span class="row-tag">{{ r.row }}</span>
              <div class="row-dots">
                <button
                  v-for="s in r.seats"
                  :key="s.id"
                  type="button"
                  class="seat-dot"
                  :class="[`seat-dot--${s.status}`, { 'is-taken': s.status === 'taken' }]"
                  :aria-disabled="s.status === 'taken'"
                  :aria-label="seatLabel(s)"
                  :aria-pressed="s.status === 'selected'"
                  @mouseenter="handleSeatEnter(s, $event)"
                  @mouseleave="handleSeatLeave"
                  @click="handleSeatClick(s)"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="seat-detail__footer">
          <span>E KAPISI (DOOR E)</span>
          <span>B KAPISI (DOOR B)</span>
          <span>D KAPISI (DOOR D)</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.venue-map { position: relative; border: 1px solid #e5e7eb; border-radius: 10px; background: #fff; padding: 16px; min-height: 460px; overflow: hidden; }
.venue-map__controls { position: relative; z-index: 3; display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
.ctrl-btn { width: 34px; height: 34px; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; color: #1d4ed8; font-size: 18px; font-weight: 600; cursor: pointer; }
.back-btn { margin-left: 6px; height: 34px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #eff6ff; color: #1d4ed8; font-size: 13px; font-weight: 600; cursor: pointer; }
.venue-map__stage-area { position: relative; transform-origin: top center; transition: transform 0.15s ease; }
.price-tooltip { position: absolute; left: 22%; top: 28%; z-index: 4; white-space: pre-line; background: #fff; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 14px; font-size: 13px; font-weight: 600; color: #111827; box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14); pointer-events: none; }
.hall-svg { width: 100%; max-width: 720px; height: auto; display: block; margin: 0 auto; }
.block-shape { cursor: pointer; transition: filter 0.15s ease; }
.block-shape:hover { filter: brightness(1.08); }
.seat-detail { position: relative; display: flex; flex-direction: column; gap: 14px; padding: 8px 12px 16px; background: #f8fafc; border-radius: 10px; }
.seat-detail.is-hidden { display: none; }
.seat-detail__header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.door-label { font-size: 11px; font-weight: 700; color: #475569; white-space: nowrap; }
.stage-bar { background: #24272b; color: #fff; font-weight: 700; font-size: 13px; padding: 8px 28px; border-radius: 4px; letter-spacing: 0.08em; }
.seat-popover { position: absolute; z-index: 20; transform: translate(-50%, -100%); pointer-events: none; min-width: 196px; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 12px; font-size: 12px; box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16); }
.seat-popover table { border-collapse: collapse; width: 100%; }
.seat-popover th, .seat-popover td { padding: 2px 12px 2px 0; text-align: left; }
.seat-popover th { color: #475569; font-weight: 600; }
.seat-popover td { font-weight: 700; color: #0f172a; }
.seat-popover__price { display: flex; justify-content: space-between; gap: 12px; margin-top: 6px; padding-top: 6px; border-top: 1px solid #e2e8f0; }
.seat-sections { display: flex; flex-direction: column; gap: 14px; align-items: center; overflow-x: auto; padding: 12px 0; }
.map__section { display: flex; flex-direction: column; gap: 7px; align-items: center; }
.map__title { margin: 0; font-size: 13px; color: #475569; }
.seat-row { display: flex; align-items: center; gap: 10px; }
.row-tag { width: 24px; font-size: 11px; font-weight: 700; color: #64748b; text-align: right; }
.row-dots { display: flex; gap: 6px; flex-wrap: nowrap; }
.seat-dot { width: 13px; height: 13px; border-radius: 999px; border: none; padding: 0; background: #737373; cursor: pointer; }
.seat-dot:hover:not(.is-taken) { transform: scale(1.25); background: #2563eb; }
.seat-dot--selected { background: #8b5cf6; outline: 2px solid #1d4ed8; }
.seat-dot--taken { background: #d4d4d8; cursor: not-allowed; }
.seat-detail__footer { display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: #64748b; padding-top: 6px; border-top: 1px solid #e2e8f0; }
</style>