<script setup lang="ts">
// Tüm layout'larda geçerli genel organism'ler (modal, çekmece, toast)
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastContainer />
  <LoginModal />
  <MiniCartDrawer />
  <MobileMenuDrawer />
  <QuickPreviewModal />
</template>
