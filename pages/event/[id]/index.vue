<script setup lang="ts">
import EventGrid from '~/components/organisms/EventGrid.vue'
import ReviewList from '~/components/organisms/ReviewList.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

import { computed, ref } from 'vue'

const id = String(useRoute().params.id)
const { data, error } = await useEvent(id)
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Etkinlik bulunamadı', fatal: true })
}

const event = computed(() => data.value!.data)
const similar = await useSimilarEvents(id)

const open = computed(() => !['sold_out', 'coming_soon', 'cancelled'].includes(event.value.status))

const fmt = (d: string) =>
  new Date(d).toLocaleString('tr-TR', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Istanbul'
  })

const formatDay = (d: string) =>
  new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', timeZone: 'Europe/Istanbul' })

const formatMonth = (d: string) =>
  new Date(d).toLocaleDateString('tr-TR', { month: 'short', timeZone: 'Europe/Istanbul' })

const formatTime = (d: string) =>
  new Date(d).toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Istanbul'
  })

function readEventField(key: string): string {
  const record = event.value as unknown as Record<string, unknown>
  const val = record[key]
  return typeof val === 'string' ? val.trim() : ''
}

const venueText = computed(() => {
  const venue = readEventField('venueName') || readEventField('venue')
  const city = readEventField('city')
  if (venue && city) return `${venue}, ${city}`
  return venue || city || ''
})

const categoryText = computed(() => {
  const raw = readEventField('categoryName') || readEventField('category') || readEventField('categorySlug')
  const normalized = raw.toLocaleLowerCase('tr-TR')
  if (!raw || normalized === 'etkinlik' || normalized === 'events' || normalized === 'event') {
    return 'MÜZİK'
  }
  if (normalized === 'music' || normalized === 'muzik' || normalized === 'müzik') {
    return 'MÜZİK'
  }
  return raw.toLocaleUpperCase('tr-TR')
})

const subCategoryText = computed(() => {
  const raw = readEventField('subCategoryName') || readEventField('subCategory')
  if (!raw && categoryText.value === 'MÜZİK') return 'Pop'
  return raw
})

const artistText = computed(() => {
  return readEventField('artistName') || readEventField('artist') || event.value.title
})

const artistSlug = computed(() => {
  return readEventField('artistSlug')
})

const minPrice = computed(() => {
  const prices = event.value.sessions.flatMap((s) => s.ticketCategories.map((c) => c.price))
  if (!prices.length) return null
  return Math.min(...prices).toLocaleString('tr-TR')
})

const activeTab = ref<'about' | 'sessions' | 'rules' | 'reviews'>('about')
const showFullDesc = ref(false)
const copied = ref(false)

const tabs = [
  { id: 'about', label: 'Etkinliğe Dair' },
  { id: 'sessions', label: 'Etkinlikleri Listele' },
  { id: 'rules', label: 'Etkinlik Kuralları' },
  { id: 'reviews', label: 'Yorumlar' }
] as const

function scrollToSection(sectionId: 'about' | 'sessions' | 'rules' | 'reviews') {
  activeTab.value = sectionId
  if (import.meta.client) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

async function goToSeatSelection(sessionId: string) {
  await navigateTo(`/seat-selection/${id}?sessionId=${sessionId}`)
}

async function shareEvent() {
  if (!import.meta.client) return
  const url = window.location.href
  try {
    if (navigator.share) {
      await navigator.share({ title: event.value.title, url })
      return
    }
    await navigator.clipboard?.writeText(url)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    // Kullanıcı paylaşımı iptal ettiyse sessizce geç
  }
}

useSeoMeta({
  title: () => `${event.value.title} – Biletix Klon`,
  description: () => event.value.description.slice(0, 160),
  ogImage: () => event.value.imageUrl
})
</script>

<template>
  <div class="detail">
    <div class="bt-top">
      <div class="bt-crumbs">
        <span>{{ categoryText }}</span>
        <template v-if="subCategoryText">
          <span>›</span>
          <span>{{ subCategoryText }}</span>
        </template>
        <span>›</span>
        <span>{{ event.title }}</span>
      </div>

      <div class="bt-head">
        <div>
          <h1 class="bt-title">{{ event.title }}</h1>
          <div class="bt-meta">
            <span v-if="event.sessions[0]">{{ fmt(event.sessions[0].startsAt) }}</span>
            <span v-if="event.sessions[0] && venueText">•</span>
            <span v-if="venueText" class="bt-meta__venue">{{ venueText }}</span>
          </div>
        </div>
        <div class="bt-actions">
          <BaseButton size="sm" variant="outline" @click="shareEvent">
            {{ copied ? 'Link kopyalandı' : 'Paylaş' }}
          </BaseButton>
        </div>
      </div>

      <div class="bt-banner">
        <img :src="event.imageUrl" :alt="event.title" />
      </div>
    </div>

    <nav class="detail__tabs" aria-label="Etkinlik bölümleri">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="detail__tab"
        :class="{ 'is-active': activeTab === tab.id }"
        @click="scrollToSection(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <div class="detail__layout">
      <main class="detail__main">
        <section id="about" class="detail__section">
          <h2>Etkinliğe Dair</h2>
          <p class="detail__desc" :class="{ 'is-clamped': !showFullDesc }">
            {{ event.description }}
          </p>
          <button
            v-if="event.description.length > 220"
            type="button"
            class="detail__more"
            @click="showFullDesc = !showFullDesc"
          >
            {{ showFullDesc ? 'Daha az göster ↑' : 'Daha fazla göster ↓' }}
          </button>
        </section>

        <section id="sessions" class="detail__section">
          <h2>Etkinlikleri Listele</h2>

          <div v-if="event.sessions.length" class="detail__sessions">
            <button
              v-for="s in event.sessions"
              :key="s.id"
              type="button"
              class="session-card"
              @click="goToSeatSelection(s.id)"
            >
              <div class="session-card__date">
                <strong>{{ formatDay(s.startsAt) }}</strong>
                <span>{{ formatMonth(s.startsAt) }}</span>
              </div>
              <div class="session-card__body">
                <div class="session-card__top">
                  <span>{{ formatTime(s.startsAt) }}</span>
                  <span class="session-card__badge" :class="{ 'is-closed': !open }">
                    {{ open ? 'Satışta' : 'Kapalı' }}
                  </span>
                </div>
                <div class="session-card__venue">{{ venueText }}</div>
                <div v-if="minPrice" class="session-card__price">
                  ₺{{ minPrice }}'den itibaren
                </div>
              </div>
              <span class="session-card__arrow" aria-hidden="true">›</span>
            </button>
          </div>
        </section>

        <section id="rules" class="detail__section">
          <h2>Etkinlik Kuralları</h2>
          <ul class="detail__rules">
            <li>Etkinlik kuralları gereği 7 yaş altındaki çocukların etkinlik alanına girişi mümkün değildir; 7 yaş ve üzerindeki tüm katılımcılar bilete tabidir.</li>
            <li>Etkinlik süresince biletinizi ve kimliğinizi yanınızda bulundurunuz.</li>
            <li>Etkinlik alanına giriş yapan seyircilerin alandan çıkış yapmaları halinde haklarını kaybederler; tekrar alana girebilmeleri için yeni bilet satın almaları gerekmektedir.</li>
            <li>Organizatör firma etkinlik için uygun görmediği kişileri içeri almama hakkına sahiptir.</li>
            <li>Organizasyon şirketi, programda ve saatlerde değişiklik yapma hakkını saklı tutar.</li>
            <li>Etkinlik alanına dışarıdan yiyecek ve içecek alınmamaktadır.</li>
            <li>Etkinlik alanına Selfie Stick ve GoPro çubukları ile girilmemektedir.</li>
            <li>Etkinlik alanına profesyonel ses ve görüntü araçları ile girilmemektedir; etkinlik süresince kayıt yapılmasına izin verilmeyecektir.</li>
            <li>Etkinlik alanına yanıcı, patlayıcı, kesici ve delici maddelerle girilmemektedir.</li>
            <li>Güvenlik personeli, etkinlik alanına giren herkesi güvenlik aramasına tabi tutacaktır.</li>
            <li>Etkinlik alanına evcil hayvan ile girilmesine izin verilmeyecektir (yalnızca rehber köpekler hariç).</li>
            <li>Etkinlik biletleri devredilemez ve iade edilemez; kayıp biletler için yenisi basılmayacaktır.</li>
          </ul>
        </section>

        <section id="reviews" class="detail__section">
          <ReviewList :event-id="id" />
        </section>
      </main>

      <aside class="detail__sidebar">
        <div class="detail__card">
          <h3>Sanatçılar</h3>
          <NuxtLink
            v-if="artistSlug"
            :to="`/search?q=${encodeURIComponent(artistText)}`"
            class="artist-row"
          >
            <img :src="event.imageUrl" :alt="artistText" class="artist-row__avatar" />
            <span class="artist-row__name">{{ artistText }}</span>
          </NuxtLink>
          <div v-else class="artist-row">
            <img :src="event.imageUrl" :alt="artistText" class="artist-row__avatar" />
            <span class="artist-row__name">{{ artistText }}</span>
          </div>
        </div>
      </aside>
    </div>

    <section v-if="similar.data.value?.data.length" class="detail__section">
      <h2>Benzer etkinlikler</h2>
      <EventGrid :events="similar.data.value.data" />
    </section>
  </div>
</template>

<style scoped>
.detail {
  display: grid;
  gap: 20px;
  max-width: 1180px;
  margin: 0 auto;
  padding: 16px 20px 48px;
}

.bt-crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.bt-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 14px;
}

.bt-title {
  margin: 0 0 6px;
  font-size: 32px;
  font-weight: 700;
  color: #111827;
}

.bt-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  color: #4b5563;
}

.bt-meta__venue {
  color: #0057d9;
  font-weight: 500;
}

.bt-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bt-banner {
  width: 100%;
  height: 340px;
  border-radius: 12px;
  overflow: hidden;
  background: #f3f4f6;
}

.bt-banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  display: block;
}

.detail__tabs {
  display: flex;
  gap: 24px;
  border-bottom: 1px solid #e5e7eb;
  overflow-x: auto;
}

.detail__tab {
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  padding: 10px 4px 12px;
  font-size: 15px;
  color: #6b7280;
  cursor: pointer;
  white-space: nowrap;
}

.detail__tab.is-active {
  color: #0057d9;
  font-weight: 600;
  border-bottom-color: #0057d9;
}

.detail__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 28px;
  align-items: start;
}

.detail__section {
  margin-bottom: 28px;
  scroll-margin-top: 120px;
}

.detail__section h2 {
  margin: 0 0 12px;
  font-size: 20px;
}

.detail__desc {
  margin: 0;
  line-height: 1.65;
  color: #374151;
}

.detail__desc.is-clamped {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.detail__more {
  margin-top: 8px;
  padding: 0;
  background: none;
  border: none;
  color: #0057d9;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.detail__sessions {
  display: grid;
  gap: 10px;
}

.session-card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  text-align: left;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  cursor: pointer;
}

.session-card:hover {
  border-color: #0057d9;
}

.session-card__date {
  min-width: 54px;
  text-align: center;
  padding-right: 14px;
  border-right: 1px solid #e5e7eb;
}

.session-card__date strong {
  display: block;
  font-size: 22px;
  line-height: 1.1;
}

.session-card__date span {
  font-size: 12px;
  color: #6b7280;
}

.session-card__body {
  flex: 1;
}

.session-card__top {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 4px;
}

.session-card__badge {
  background: #16a34a;
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
}

.session-card__badge.is-closed {
  background: #6b7280;
}

.session-card__venue {
  font-size: 13px;
  color: #374151;
}

.session-card__price {
  margin-top: 2px;
  font-size: 13px;
  color: #0057d9;
  font-weight: 600;
}

.session-card__arrow {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #0057d9;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 20px;
}

.detail__rules {
  margin: 0;
  padding-left: 18px;
  line-height: 1.75;
  color: #374151;
  font-size: 14px;
}

.detail__card {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
}

.detail__card h3 {
  margin: 0 0 12px;
  font-size: 17px;
}

.artist-row {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: #0057d9;
  font-weight: 600;
  font-size: 14px;
}

.artist-row__avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
}

@media (max-width: 900px) {
  .detail__layout {
    grid-template-columns: 1fr;
  }
}
</style>