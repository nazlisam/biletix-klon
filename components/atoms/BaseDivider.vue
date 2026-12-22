<script setup lang="ts">
defineProps<{ vertical?: boolean }>()
</script>

<template>
  <hr class="divider" :class="{ 'divider--vertical': vertical }" :aria-orientation="vertical ? 'vertical' : 'horizontal'">
</template>

<style scoped>
.divider { margin: 8px 0; border: 0; border-top: 1px solid var(--color-border); }
.divider--vertical { display: inline-block; height: 1em; margin: 0 8px; border-top: 0; border-left: 1px solid var(--color-border); vertical-align: middle; }
</style>
