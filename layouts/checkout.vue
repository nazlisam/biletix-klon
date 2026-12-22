<script setup lang="ts">
import { computed, resolveComponent } from 'vue'

const link = resolveComponent('NuxtLink')
const route = useRoute()
const steps = [
  { key: 'address', label: 'Adres' },
  { key: 'delivery', label: 'Teslimat' },
  { key: 'payment', label: 'Ödeme' },
  { key: 'confirmation', label: 'Onay' }
]
// Sayfa, definePageMeta({ checkoutStep: 'payment' }) ile adımını bildirir
const current = computed(() => (route.meta.checkoutStep as string | undefined) ?? 'address')
</script>

<template>
  <div class="checkout">
    <header class="container checkout__head">
      <component :is="link" to="/" aria-label="Ana sayfa"><BaseLogo /></component>
      <StepIndicator class="checkout__steps" :steps="steps" :current="current" />
    </header>
    <main class="container checkout__main"><slot /></main>
  </div>
</template>

<style scoped>
.checkout { min-height: 100vh; background: var(--color-surface); }
.checkout__head { display: flex; align-items: center; gap: 32px; padding-block: 16px; background: var(--color-bg); max-width: none; }
.checkout__steps { flex: 1; max-width: 640px; }
.checkout__main { padding-block: 24px; }
@media (max-width: 700px) { .checkout__head { flex-direction: column; align-items: flex-start; gap: 12px; } }
</style>
