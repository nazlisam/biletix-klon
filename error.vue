<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number; statusMessage?: string } }>()
</script>

<template>
  <div class="container page">
    <h1>{{ props.error.statusCode === 404 ? '404 – Sayfa bulunamadı' : 'Bir şeyler ters gitti' }}</h1>
    <p>{{ props.error.statusMessage }}</p>
    <button type="button" @click="clearError({ redirect: '/' })">Ana sayfaya dön</button>
  </div>
</template>
