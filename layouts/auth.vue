<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

interface AuthSlide {
  src: string
  alt: string
  title: string
  description: string
}

const slides: AuthSlide[] = [
  {
    src: '/img/auth/slide-1.jpg',
    alt: 'Festival ve havai fişek gösterisi',
    title: "Biletix'e Üye Ol!",
    description: 'E-posta gönderimlerine izin ver, binlerce etkinlik arasında kaybolma.',
  },
  {
    src: '/img/auth/slide-2.jpg',
    alt: 'Salon koltukları',
    title: 'En iyi koltuğu erkenden kap',
    description: 'Tiyatro, sinema ve özel gösterimlerde salon planını anında incele.',
  },
  {
    src: '/img/auth/slide-3.jpg',
    alt: 'Sahne performansı ve ışıklar',
    title: 'Canlı anları kaçırma',
    description: 'Konser ve sahne biletlerini tek hesapta güvenle sakla.',
  },
]

const activeIndex = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

function goToSlide(index: number) {
  activeIndex.value = (index + slides.length) % slides.length
}

function startAutoSlide() {
  stopAutoSlide()
  timer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % slides.length
  }, 4000)
}

function stopAutoSlide() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(startAutoSlide)
onBeforeUnmount(stopAutoSlide)
</script>

<template>
  <div class="auth-shell">
    <aside class="auth-aside">
      <div class="slider-viewport" aria-hidden="true">
        <div
          class="slider-track"
          :style="{ transform: `translateX(-${activeIndex * 100}%)` }"
        >
          <img
            v-for="slide in slides"
            :key="slide.src"
            :src="slide.src"
            :alt="slide.alt"
            class="slide-img"
          />
        </div>
      </div>

      <div class="auth-aside-scrim" />

      <NuxtLink to="/" class="brand-link" aria-label="Biletix Ana Sayfa">
        <img
          src="/img/auth/logo.svg"
          alt="Biletix Ticketmaster Türkiye"
          class="brand-logo"
        />
      </NuxtLink>

      <div class="promo-area">
        <div class="promo-copy">
          <h2>{{ slides[activeIndex].title }}</h2>
          <p>{{ slides[activeIndex].description }}</p>
        </div>

        <div class="slide-dots" role="tablist" aria-label="Tanıtım görselleri">
          <button
            v-for="(slide, index) in slides"
            :key="slide.src"
            type="button"
            role="tab"
            :aria-selected="index === activeIndex"
            :aria-label="`${index + 1}. görsel`"
            class="slide-dot"
            :class="{ 'is-active': index === activeIndex }"
            @click="goToSlide(index); startAutoSlide()"
          />
        </div>
      </div>
    </aside>

    <main class="auth-main">
      <header class="auth-header">
        <NuxtLink to="/" class="mobile-brand-link" aria-label="Biletix Ana Sayfa">
          <img
            src="/img/auth/logo.svg"
            alt="Biletix Ticketmaster Türkiye"
            class="brand-logo brand-mobile"
          />
        </NuxtLink>

        <div class="header-cta">
          <span class="cta-hint">Hesabın yok mu?</span>
          <NuxtLink to="/register" class="register-btn">Hesap Oluştur</NuxtLink>
        </div>
      </header>

      <div class="auth-slot">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  background: #ffffff;
}

.auth-aside {
  position: relative;
  background: #0c111b;
  color: #ffffff;
  padding: 36px 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.slider-viewport {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.slider-track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.slide-img {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

.auth-aside-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgba(8, 12, 20, 0.35) 0%,
    rgba(8, 12, 20, 0.22) 45%,
    rgba(8, 12, 20, 0.82) 100%
  );
  pointer-events: none;
}

.brand-link {
  position: relative;
  z-index: 2;
  display: inline-flex;
  width: fit-content;
}

.brand-logo {
  height: 44px;
  width: auto;
  object-fit: contain;
  display: block;
}

.promo-area {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 480px;
}

.promo-copy h2 {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 6px;
}

.promo-copy p {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
  line-height: 1.5;
}

.slide-dots {
  display: flex;
  align-items: center;
  gap: 8px;
}

.slide-dot {
  width: 10px;
  height: 10px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: width 0.25s ease, background-color 0.25s ease;
}

.slide-dot.is-active {
  width: 26px;
  background: #ffffff;
}

.auth-main {
  padding: 24px 36px;
  display: flex;
  flex-direction: column;
}

.auth-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 44px;
}

.mobile-brand-link {
  display: none;
}

.brand-mobile {
  height: 34px;
  filter: brightness(0) saturate(100%) invert(26%) sepia(92%) saturate(2351%)
    hue-rotate(199deg) brightness(95%) contrast(99%);
}

.header-cta {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.cta-hint {
  font-size: 13px;
  color: #4b5563;
}

.register-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  color: #026cdf;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  background: #ffffff;
}

.register-btn:hover {
  border-color: #026cdf;
  background: #f5f9ff;
}

.auth-slot {
  flex: 1;
  display: grid;
  place-items: center;
}

@media (max-width: 900px) {
  .auth-shell {
    grid-template-columns: 1fr;
  }

  .auth-aside {
    display: none;
  }

  .auth-header {
    justify-content: space-between;
  }

  .mobile-brand-link {
    display: inline-flex;
  }

  .cta-hint {
    display: none;
  }
}
</style>