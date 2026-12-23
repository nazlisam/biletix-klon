<script setup lang="ts">
import SeatMap from '~/components/organisms/SeatMap.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

import { computed, onMounted, ref } from 'vue'

const route = useRoute()
const id = String(route.params.id)
const { data, error: eventError } = await useEvent(id)
if (eventError.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Etkinlik bulunamadı', fatal: true })
}

const event = data.value.data
const session = event.sessions.find((s) => s.id === route.query.sessionId) ?? event.sessions[0]
const categories = session?.ticketCategories ?? []

const DEFAULT_CATEGORIES = [
  { id: 'cat-vip', name: 'VIP', price: 13500 },
  { id: 'cat-1', name: '1. Kategori', price: 10500 },
  { id: 'cat-2', name: '2. Kategori', price: 9500 },
  { id: 'cat-3', name: '3. Kategori', price: 7500 },
  { id: 'cat-4', name: '4. Kategori', price: 5500 },
  { id: 'cat-5', name: '5. Kategori', price: 3500 }
]

const categoryOptions = computed(() => (categories.length ? categories : DEFAULT_CATEGORIES))

const DEFAULT_BLOCKS = ['A', 'B', 'C']

const sectionOptions = computed(() => {
  const fromSeats = [...new Set(seats.value.map((s) => s.section.trim()).filter(Boolean))]
  const pool = fromSeats.length ? fromSeats : DEFAULT_BLOCKS
  if (!selectedCategoryId.value) return pool
  const filtered = [
    ...new Set(
      seats.value
        .filter((s) => s.ticketCategoryId === selectedCategoryId.value)
        .map((s) => s.section.trim())
        .filter(Boolean)
    )
  ]
  return filtered.length ? filtered : pool
})

const venueText = computed(() => {
  const e = event as unknown as Record<string, unknown>
  const venue = String(e.venueName || e.venue || '').trim()
  const city = String(e.city || '').trim()
  if (venue && city) return `${venue}, ${city}`
  return venue || city || ''
})

const { seats, selectedSeats, total, loading, error, load, toggle, maxSeats } = useSeatSelection(
  id,
  session?.id ?? '',
  categories
)
const { addToCart } = useCart()

const topTab = ref<'plan' | 'tickets' | 'seats' | 'extras' | 'about'>('plan')
const mode = ref<'map' | 'auto'>('auto')
const ticketType = ref('GENEL SATIŞ')
const selectedCategoryId = ref('')
const selectedSection = ref('')
const autoCount = ref(1)
const showPlanBanner = ref(false)

const topTabs = [
  { id: 'plan', label: 'Oturma Planı' },
  { id: 'tickets', label: 'Biletler' },
  { id: 'seats', label: 'Koltuk Seçimi' },
  { id: 'extras', label: 'İlgili Ürünler ve Hizmetler' },
  { id: 'about', label: 'Etkinliğe Dair' }
] as const

function formatTl(price: number) {
  return `${price.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}₺`
}

function onTopTab(tabId: (typeof topTabs)[number]['id']) {
  topTab.value = tabId
  if (tabId === 'plan' || tabId === 'seats') mode.value = 'map'
  if (tabId === 'tickets') mode.value = 'auto'
  if (tabId === 'about' && import.meta.client) {
    document.getElementById('seat-about')?.scrollIntoView({ behavior: 'smooth' })
  }
}

function findBestSeats() {
  const pool = seats.value.filter((s) => {
    if (s.status !== 'available') return false
    if (selectedCategoryId.value && s.ticketCategoryId !== selectedCategoryId.value) return false
    if (selectedSection.value && s.section !== selectedSection.value) return false
    return true
  })

  const remainingSlots = Math.max(0, maxSeats - selectedSeats.value.length)
  const targetCount = Math.min(autoCount.value, remainingSlots)
  for (const seat of pool.slice(0, targetCount)) {
    toggle(seat.id)
  }
}

onMounted(load)

async function add() {
  if (!session || !selectedSeats.value.length) return

  const grouped = new Map<string, typeof selectedSeats.value>()
  for (const s of selectedSeats.value) {
    const key = s.ticketCategoryId || 'default'
    const bucket = grouped.get(key) ?? []
    bucket.push(s)
    grouped.set(key, bucket)
  }

  let addedAny = false
  for (const [catId, groupSeats] of grouped.entries()) {
    const realCat = categories.find((rc) => rc.id === catId)
    const fallbackCat = DEFAULT_CATEGORIES.find((dc) => dc.id === catId)
    const unitPrice = realCat?.price ?? fallbackCat?.price ?? groupSeats[0]?.price ?? 0

    addToCart(
      {
        eventId: event.id,
        sessionId: session.id,
        ticketCategoryId: catId,
        title: event.title,
        imageUrl: event.imageUrl ?? '',
        unitPrice,
        quantity: groupSeats.length,
        seatIds: groupSeats.map((s) => s.id)
      },
      false
    )
    addedAny = true
  }

  if (addedAny) {
    await navigateTo('/cart')
  }
}

useSeoMeta({ title: `Koltuk seçimi – ${event.title}`, robots: 'noindex' })
</script>

<template>
  <div class="seat-page">
    <ErrorState v-if="error" title="Hata" :message="error" @retry="load" />
    <BaseSpinner v-else-if="loading" />

    <div v-else class="seat-page__layout">
      <section class="seat-page__main">
        <nav class="subnav" aria-label="Performans bölümleri">
          <button
            v-for="t in topTabs"
            :key="t.id"
            type="button"
            class="subnav__btn"
            :class="{ 'is-active': topTab === t.id }"
            @click="onTopTab(t.id)"
          >
            {{ t.label }}
          </button>
        </nav>

        <button
          type="button"
          class="plan-banner"
          @click="showPlanBanner = !showPlanBanner; mode = 'map'"
        >
          <span class="plan-banner__pill">Etkinliğe Ait Oturma Planını Gör ›</span>
          <span class="plan-banner__visual" aria-hidden="true" />
        </button>

        <div v-if="showPlanBanner" class="plan-caption">
          {{ venueText || event.title }} — Harita üzerinden blok ve koltuk seçebilirsiniz.
        </div>

        <h1 class="seat-page__title">Biletler</h1>

        <div class="mode-tabs" role="tablist" aria-label="Koltuk seçim modu">
          <button
            type="button"
            role="tab"
            class="mode-tab"
            :class="{ 'is-active': mode === 'map' }"
            :aria-selected="mode === 'map'"
            @click="mode = 'map'"
          >
            Harita Üzerinden Seçim
          </button>
          <button
            type="button"
            role="tab"
            class="mode-tab"
            :class="{ 'is-active': mode === 'auto' }"
            :aria-selected="mode === 'auto'"
            @click="mode = 'auto'"
          >
            Otomatik Seçim
          </button>
        </div>

        <SeatMap
          v-if="mode === 'map'"
          :seats="seats"
          :categories="categories"
          @toggle="toggle"
        />

        <div v-else class="auto-panel">
          <div class="auto-bar">
            <label class="auto-field">
              <span>BİLET TÜRÜ*</span>
              <select v-model="ticketType">
                <option value="GENEL SATIŞ">GENEL SATIŞ</option>
              </select>
            </label>

            <label class="auto-field">
              <span>KATEGORİ</span>
              <select v-model="selectedCategoryId" @change="selectedSection = ''">
                <option value="">KATEGORİ</option>
                <option v-for="c in categoryOptions" :key="c.id" :value="c.id">
                  {{ c.name }} {{ formatTl(c.price) }}
                </option>
              </select>
            </label>

            <label class="auto-field">
              <span>BÖLÜM / BLOK*</span>
              <select v-model="selectedSection">
                <option value="">BÖLÜM / BLOK*</option>
                <option v-for="sec in sectionOptions" :key="sec" :value="sec">
                  Blok {{ sec }}
                </option>
              </select>
            </label>
          </div>

          <div class="auto-empty">
            <div class="auto-empty__icon" aria-hidden="true">🎟</div>
            <p v-if="!selectedCategoryId">Bilet fiyatlarını görebilmek için kategori seçiniz.</p>
            <template v-else>
              <p>Seçili kategoriye uygun koltukları bulmak için adet seçin.</p>
              <div class="auto-actions">
                <select v-model.number="autoCount" aria-label="Bilet adedi">
                  <option v-for="n in maxSeats" :key="n" :value="n">{{ n }} Bilet</option>
                </select>
                <BaseButton @click="findBestSeats">Bilet Bul</BaseButton>
              </div>
            </template>
          </div>

          <div class="auto-note">
            <p>Sepet başına ₺20,00 sipariş bedeli eklenir.</p>
            <p>Kampanya ve indirimler, profil seçimine göre bilet fiyatına yansıtılır.</p>
          </div>
        </div>

        <section id="seat-about" class="seat-about">
          <h2>Etkinliğe Dair</h2>
          <p>{{ event.description }}</p>
        </section>
      </section>

      <aside class="summary-card" aria-label="Seçim özeti">
        <div class="summary-card__stripe" />
        <div class="summary-card__body">
          <template v-if="!selectedSeats.length">
            <div class="summary-card__icon" aria-hidden="true">🎟</div>
            <p class="summary-card__empty-title">Henüz bilet seçmediniz.</p>
            <p class="summary-card__empty-sub">Hemen bilet seçebilirsiniz.</p>
            <button type="button" class="summary-card__cta" @click="mode = 'auto'; findBestSeats()">
              Bilet Bul
            </button>
          </template>

          <template v-else>
            <p class="summary-card__count">
              {{ selectedSeats.length }} / {{ maxSeats }} koltuk seçildi
            </p>
            <ul class="summary-card__list">
              <li v-for="s in selectedSeats" :key="s.id">
                <span>Blok {{ s.section }} · Sıra {{ s.row }} · No {{ s.number }}</span>
                <button type="button" class="summary-card__remove" @click="toggle(s.id)">×</button>
              </li>
            </ul>
            <div class="summary-card__total">
              <span>Toplam</span>
              <BasePrice :amount="total" />
            </div>
            <BaseButton class="summary-card__full" @click="add">Sepete ekle</BaseButton>
          </template>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.seat-page { max-width: 1240px; margin: 0 auto; padding: 16px 20px 48px; }
.seat-page__layout { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 28px; align-items: start; }
.seat-page__main { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

.subnav { display: flex; gap: 22px; border-bottom: 1px solid #e5e7eb; overflow-x: auto; padding-bottom: 2px; }
.subnav__btn { background: none; border: none; border-bottom: 3px solid transparent; padding: 10px 2px; font-size: 14px; color: #4b5563; cursor: pointer; white-space: nowrap; }
.subnav__btn.is-active { color: #0057d9; font-weight: 600; border-bottom-color: #0057d9; }

.plan-banner { position: relative; display: flex; align-items: center; width: 100%; height: 64px; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; background: #140507; padding: 0; cursor: pointer; }
.plan-banner__pill { position: relative; z-index: 2; height: 100%; display: inline-flex; align-items: center; padding: 0 22px; background: #fff; color: #0057d9; font-weight: 600; font-size: 14px; border-radius: 0 24px 24px 0; }
.plan-banner__visual { position: absolute; inset: 0; background: radial-gradient(circle at 75% 50%, rgba(220, 38, 38, 0.55), rgba(20, 5, 7, 0.95)); }
.plan-caption { font-size: 13px; color: #4b5563; }

.seat-page__title { margin: 4px 0 0; font-size: 22px; font-weight: 600; color: #111827; }

.mode-tabs { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #e5e7eb; }
.mode-tab { padding: 12px 16px; background: #fff; border: none; border-bottom: 2px solid transparent; font-weight: 600; font-size: 15px; color: #0057d9; cursor: pointer; }
.mode-tab.is-active { background: #e8f1ff; border-bottom-color: #0057d9; border-radius: 6px 6px 0 0; }

.auto-panel { border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; background: #fff; }
.auto-bar { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; padding: 16px; background: #eef4fc; }
.auto-field { display: flex; flex-direction: column; gap: 4px; background: #fff; border: 1px solid #d1d5db; border-radius: 8px; padding: 8px 12px; }
.auto-field span { font-size: 11px; font-weight: 700; color: #0057d9; letter-spacing: 0.03em; }
.auto-field select { border: none; background: transparent; font-size: 14px; font-weight: 500; color: #111827; outline: none; }

.auto-empty { min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 28px; text-align: center; color: #4b5563; }
.auto-empty__icon { font-size: 40px; opacity: 0.45; }
.auto-actions { display: flex; gap: 10px; align-items: center; margin-top: 6px; }
.auto-actions select { padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; }

.auto-note { padding: 0 20px 16px; font-size: 12px; color: #6b7280; line-height: 1.5; }
.auto-note p { margin: 0; }

.seat-about { margin-top: 12px; padding-top: 16px; border-top: 1px solid #e5e7eb; }
.seat-about h2 { margin: 0 0 8px; font-size: 18px; }
.seat-about p { margin: 0; color: #374151; line-height: 1.6; }

.summary-card { border: 1px solid #e5e7eb; border-radius: 14px; overflow: hidden; background: #fff; position: sticky; top: 20px; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06); }
.summary-card__stripe { height: 14px; background: repeating-linear-gradient(45deg, #2563eb, #2563eb 8px, #93c5fd 8px, #93c5fd 16px); }
.summary-card__body { padding: 24px 20px; text-align: center; display: flex; flex-direction: column; gap: 10px; }
.summary-card__icon { font-size: 32px; opacity: 0.5; }
.summary-card__empty-title { margin: 0; font-weight: 700; color: #111827; }
.summary-card__empty-sub { margin: 0; font-size: 13px; color: #6b7280; }
.summary-card__cta { margin-top: 6px; width: 100%; padding: 10px 16px; border-radius: 8px; border: 1px solid #2563eb; background: #fff; color: #2563eb; font-weight: 600; cursor: pointer; }
.summary-card__cta:hover { background: #eff6ff; }
.summary-card__count { margin: 0; font-weight: 700; text-align: left; }
.summary-card__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; text-align: left; }
.summary-card__list li { display: flex; justify-content: space-between; align-items: center; font-size: 13px; padding: 6px 8px; border-radius: 6px; background: #f8fafc; }
.summary-card__remove { border: none; background: transparent; font-size: 16px; cursor: pointer; }
.summary-card__total { display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid #e5e7eb; font-weight: 700; }
.summary-card__full { width: 100%; }

@media (max-width: 960px) {
  .seat-page__layout { grid-template-columns: 1fr; }
  .auto-bar { grid-template-columns: 1fr; }
}
</style>