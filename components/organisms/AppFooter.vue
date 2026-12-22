<script setup lang="ts">
import BaseLogo from '~/components/atoms/BaseLogo.vue'
</script>

<template>
  <footer class="footer">
    <div class="container footer__grid">
      <div class="footer__logo"><BaseLogo /></div>
      <nav aria-label="Hakkımızda"><h2>Hakkımızda</h2><NuxtLink to="/about">Biz Kimiz</NuxtLink><NuxtLink to="/contact">Bize Ulaşın</NuxtLink><NuxtLink to="/privacy">Gizlilik Politikası</NuxtLink></nav>
      <nav aria-label="Yardım Edelim"><h2>Yardım Edelim</h2><NuxtLink to="/faq">Yardım / SSS</NuxtLink><NuxtLink to="/returns">İade Koşulları</NuxtLink><NuxtLink to="/terms">Kullanım Koşulları</NuxtLink></nav>
      <nav aria-label="Keşfet"><h2>Keşfet</h2><NuxtLink to="/campaigns">Kampanyalar</NuxtLink><NuxtLink to="/account">Hesabım</NuxtLink><NuxtLink to="/search">Tüm Etkinlikler</NuxtLink></nav>
    </div>
    <p class="container">Eğitim amaçlı klon projesidir. Gerçek satış yapılmaz.</p>
  </footer>
</template>

<style scoped>
.footer { margin-top: 48px; padding-block: 32px; background: #252b33; color: #fff; font-size: 0.875rem; }
.footer__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.footer h2 { font-size: 1rem; }
.footer nav a { display: block; padding-block: 5px; }
.footer__logo :deep(*) { color: #fff; }
@media (max-width: 700px) { .footer__grid { grid-template-columns: 1fr 1fr; } }
</style>
