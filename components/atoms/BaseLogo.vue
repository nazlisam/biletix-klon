<script setup lang="ts">
// Yer tutucu logo: hedef sitenin gerçek logosu kullanılmaz (telif).
withDefaults(defineProps<{ variant?: 'full' | 'mark'; light?: boolean; size?: number }>(), { variant: 'full', size: 28 })
</script>

<template>
  <span class="logo" :class="{ 'logo--light': light }" role="img" aria-label="Biletix Klon">
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" />
    </svg>
    <span v-if="variant === 'full'" class="logo__text">biletix<b>klon</b></span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 8px; color: var(--color-primary); font-weight: 700; font-size: 1.25rem; letter-spacing: -0.02em; }
.logo--light { color: #fff; }
.logo__text b { color: var(--color-accent); font-weight: 700; }
</style>
