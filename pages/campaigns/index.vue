<script setup lang="ts">
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import type { ApiResponse, Campaign } from '~/types'
const { public: { apiBase } } = useRuntimeConfig()
const { data, error, pending, refresh } = await useFetch<ApiResponse<Campaign[]>>(`${apiBase}/campaigns`)
useSeoMeta({ title: 'Kampanyalar – Biletix Klon', description: 'Kampanyalar sayfası', ogTitle: 'Kampanyalar' })
</script>

<template>
  <div class="page">
<h1>Kampanyalar</h1>
<BaseSpinner v-if="pending" /><ErrorState v-else-if="error" title="Hata" message="Kampanyalar yüklenemedi" @retry="refresh()" />
<EmptyState v-else-if="!data?.data.length" title="Kampanya yok" message="Yakında yeni kampanyalar eklenecek." />
<NuxtLink v-for="c in data?.data" :key="c.id" class="card" :to="`/campaigns/${c.slug}`"><strong>{{ c.title }}</strong> · {{ c.discountLabel }}</NuxtLink>
  </div>
</template>
