<script setup lang="ts">
// public/img/logo.svg dosyasını gösterir; yalnızca eğitim amaçlı kullanım.
withDefaults(defineProps<{ variant?: 'full' | 'mark'; light?: boolean; size?: number }>(), { variant: 'full', size: 28 })
</script>

<template>
  <span class="logo" :class="{ 'logo--light': light }" role="img" aria-label="Biletix Klon">
    <img :src="'/img/logo.svg'" alt="" :style="{ height: `${Math.round(size * 1.8)}px` }">
  </span>
</template>

<style scoped>
.logo { display: inline-flex; padding: 2px 8px; border-radius: var(--radius); background: var(--color-primary); }
.logo--light { background: transparent; padding: 0; }
.logo img { display: block; width: auto; }
</style>
