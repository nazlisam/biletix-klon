<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { resolveComponent } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import type { Banner } from '~/types'

const props = withDefaults(defineProps<{ banners: Banner[]; interval?: number }>(), { interval: 5000 })

const link = resolveComponent('NuxtLink')
const index = ref(0)
const paused = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const go = (i: number) => { index.value = (i + props.banners.length) % props.banners.length }

onMounted(() => {
  // Hareket azaltma tercihi varsa otomatik oynatma yapılmaz
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    if (!paused.value && props.banners.length > 1) go(index.value + 1)
  }, props.interval)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <section
    v-if="banners.length"
    class="hero"
    aria-roledescription="carousel"
    aria-label="Öne çıkan etkinlikler"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div class="hero__track" :style="{ transform: `translateX(-${index * 100}%)` }">
      <component
        :is="link"
        v-for="(b, i) in banners"
        :key="b.id"
        :to="b.linkTo"
        class="hero__slide"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${i + 1} / ${banners.length}`"
        :aria-hidden="i !== index"
        :tabindex="i === index ? 0 : -1"
      >
        <BaseImage :src="b.imageUrl" :alt="b.title" ratio="1900 / 535" :lazy="i > 0" />
        <span class="hero__info">
          <span class="hero__title">{{ b.title }}</span>
          <span>Çeşitli Mekanlar</span>
          <span class="hero__cta">Hemen Satın Al</span>
        </span>
      </component>
    </div>

    <template v-if="banners.length > 1">
      <BaseButton class="hero__nav hero__nav--prev" variant="ghost" aria-label="Önceki" @click="go(index - 1)">
        <BaseIcon name="chevron-left" />
      </BaseButton>
      <BaseButton class="hero__nav hero__nav--next" variant="ghost" aria-label="Sonraki" @click="go(index + 1)">
        <BaseIcon name="chevron-right" />
      </BaseButton>
      <div class="hero__dots" role="group" aria-label="Slayt seçimi">
        <button
          v-for="(b, i) in banners"
          :key="b.id"
          type="button"
          class="hero__dot"
          :class="{ 'hero__dot--on': i === index }"
          :aria-label="`${i + 1}. slayta git`"
          :aria-current="i === index || undefined"
          @click="go(i)"
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.hero { position: relative; overflow: hidden; border-radius: var(--radius-lg); background: var(--color-surface); }
.hero__track { display: flex; transition: transform 0.5s ease; }
.hero__slide { flex: 0 0 100%; display: block; }
.hero__nav { position: absolute; top: 50%; transform: translateY(-50%); background: rgb(255 255 255 / 0.85); border-radius: 50%; padding: 8px; }
.hero__nav--prev { left: 12px; }
.hero__nav--next { right: 12px; }
.hero__dots { position: absolute; left: 0; right: 0; bottom: 10px; display: flex; justify-content: center; gap: 8px; }
.hero__dot { width: 10px; height: 10px; padding: 0; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.6); cursor: pointer; }
.hero__dot--on { background: var(--color-primary); }
.hero__dot:focus-visible { outline: none; box-shadow: var(--focus-ring); }
@media (prefers-reduced-motion: reduce) { .hero__track { transition: none; } }
.hero { border-radius: 0; }
.hero__slide { position: relative; }
.hero__info { position: absolute; left: clamp(64px, 3.3vw, 63px); bottom: 9%; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; color: #fff; text-shadow: 0 1px 6px rgb(0 0 0 / 0.7); }
.hero__title { font-size: 1.6rem; }
.hero__cta { padding: 12px 30px; border-radius: var(--radius-sm); background: var(--color-primary); font-weight: 700; text-shadow: none; }
.hero__nav { background: rgb(0 0 0 / 0.35); color: #fff; }
@media (max-width: 700px) { .hero__slide :deep(.img) { aspect-ratio: 4 / 3 !important; } .hero__info { gap: 6px; bottom: 28px; } .hero__title { font-size: 1.1rem; } .hero__cta { padding: 8px 16px; } }
.hero__info { right: 0; left: 0; bottom: 0; padding: 70px clamp(64px, 3.3vw, 63px) 28px; gap: 8px; background: linear-gradient(transparent, rgb(0 0 0 / 0.6)); }
.hero__info > span:not(.hero__cta) { font-size: 0.9rem; }
.hero__info > .hero__title { font-size: 1.15rem; }
.hero__cta { padding: 9px 24px; }
</style>
