<script setup lang="ts">
import { resolveComponent } from 'vue'
const link = resolveComponent('NuxtLink')
</script>

<template>
  <div class="auth">
    <component :is="link" to="/" class="auth__logo" aria-label="Ana sayfa"><BaseLogo /></component>
    <main class="auth__card"><slot /></main>
  </div>
</template>

<style scoped>
.auth { min-height: 100vh; display: flex; flex-direction: column; align-items: center; gap: 24px; padding: 40px 16px; background: var(--color-surface); }
.auth__card { width: min(440px, 100%); padding: 28px; background: var(--color-bg); border-radius: var(--radius-lg); box-shadow: var(--shadow); }
</style>
