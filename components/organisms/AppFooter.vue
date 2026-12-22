<script setup lang="ts">
import { resolveComponent } from 'vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseLogo from '~/components/atoms/BaseLogo.vue'

const link = resolveComponent('NuxtLink')
const groups = [
  { title: 'Kurumsal', links: [{ label: 'Hakkımızda', to: '/about' }, { label: 'Sık sorulan sorular', to: '/faq' }, { label: 'İletişim', to: '/contact' }] },
  { title: 'Yasal', links: [{ label: 'Gizlilik politikası', to: '/privacy' }, { label: 'İade ve değişim', to: '/returns' }, { label: 'Kullanım koşulları', to: '/terms' }] },
  { title: 'Keşfet', links: [{ label: 'Kampanyalar', to: '/campaigns' }, { label: 'Favorilerim', to: '/favorites' }, { label: 'Hesabım', to: '/account' }] }
]
</script>

<template>
  <footer class="footer">
    <div class="container footer__grid">
      <div class="footer__brand">
        <BaseLogo light />
        <p>Bu site, Web Programlama dersi kapsamında geliştirilmiş eğitim amaçlı bir ön yüz klonudur. Gerçek satış yapılmaz.</p>
      </div>
      <nav v-for="g in groups" :key="g.title" :aria-label="g.title">
        <h2 class="footer__title">{{ g.title }}</h2>
        <ul class="footer__list">
          <li v-for="l in g.links" :key="l.to"><component :is="link" :to="l.to" class="footer__link">{{ l.label }}</component></li>
        </ul>
      </nav>
    </div>
    <div class="container"><BaseDivider /><p class="footer__copy">© {{ new Date().getFullYear() }} Biletix Klon · Yalnızca eğitim amaçlıdır</p></div>
  </footer>
</template>

<style scoped>
.footer { margin-top: 48px; padding: 32px 0 16px; background: #14222f; color: #d7dde3; }
.footer__grid { display: grid; grid-template-columns: 2fr repeat(3, 1fr); gap: 24px; }
.footer__brand p { max-width: 36ch; font-size: 0.875rem; color: #a9b4bf; }
.footer__title { margin: 0 0 8px; font-size: 0.9375rem; color: #fff; }
.footer__list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }
.footer__link { font-size: 0.875rem; color: #a9b4bf; }
.footer__link:hover { color: #fff; text-decoration: underline; }
.footer__copy { margin: 0; font-size: 0.8125rem; color: #a9b4bf; text-align: center; }
@media (max-width: 700px) { .footer__grid { grid-template-columns: 1fr 1fr; } .footer__brand { grid-column: 1 / -1; } }
</style>
