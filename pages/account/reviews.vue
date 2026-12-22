<script setup lang="ts">
import ReviewList from '~/components/organisms/ReviewList.vue'
definePageMeta({ layout: 'account', middleware: ['auth'] })
</script>

<template>
  <div class="page">
<h1>Yorumlarım</h1>
<ReviewList mine />
  </div>
</template>
