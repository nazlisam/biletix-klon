<script setup lang="ts"></script>

<template>
  <div class="shell">
    <AppHeader />
    <main class="container shell__main"><slot /></main>
    <AppFooter />
  </div>
</template>

<style scoped>
.shell { min-height: 100vh; display: flex; flex-direction: column; }
.shell__main { flex: 1; width: 100%; padding-block: 24px; }
</style>
