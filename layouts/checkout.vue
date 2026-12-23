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
    <header class="checkout__head">
      <div class="container checkout__head-inner">
        <component :is="link" to="/" class="checkout__logo" aria-label="Ana sayfa">
          <BaseLogo />
        </component>
        <div class="checkout__steps-wrap">
          <StepIndicator class="checkout__steps" :steps="steps" :current="current" />
        </div>
      </div>
    </header>
    <main class="container checkout__main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.checkout {
  min-height: 100vh;
  background: var(--color-surface, #f4f6f9);
}

.checkout__head {
  background: #0057d9;
  border-bottom: 1px solid #0046b0;
  box-shadow: 0 2px 10px rgba(0, 57, 148, 0.16);
}

.checkout__head-inner {
  display: flex;
  align-items: center;
  gap: 32px;
  padding-block: 14px;
}

.checkout__logo {
  display: inline-flex;
  align-items: center;
  flex: none;
  text-decoration: none;
}

.checkout__steps-wrap {
  flex: 1;
  max-width: 660px;
  background: #fff;
  padding: 10px 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.checkout__steps {
  width: 100%;
}

.checkout__main {
  padding-block: 28px;
}

@media (max-width: 700px) {
  .checkout__head-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .checkout__steps-wrap {
    max-width: none;
    padding: 8px 12px;
  }
}
</style>