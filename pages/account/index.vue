<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
definePageMeta({ layout: 'account', middleware: ['auth'] })
const { user, logout } = useAuth()
</script>

<template>
  <div class="page">
<h1>Profilim</h1>
<p>{{ user?.displayName }}</p><p>{{ user?.email }}</p>
<BaseButton variant="outline" @click="logout">Çıkış yap</BaseButton>
  </div>
</template>
