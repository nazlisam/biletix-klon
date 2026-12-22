<script setup lang="ts"></script>

<template>
  <div class="shell">
    <AppHeader />
    <div class="container account">
      <AccountSidebar class="account__side" />
      <main class="account__main"><slot /></main>
    </div>
    <AppFooter />
  </div>
</template>

<style scoped>
.shell { min-height: 100vh; display: flex; flex-direction: column; }
.account { flex: 1; width: 100%; display: grid; grid-template-columns: 260px 1fr; gap: 24px; padding-block: 24px; align-items: start; }
.account__side { position: sticky; top: 130px; }
@media (max-width: 800px) { .account { grid-template-columns: 1fr; } .account__side { position: static; } }
</style>
