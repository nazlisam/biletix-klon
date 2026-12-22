<script setup lang="ts">
import AddressModal from '~/components/organisms/AddressModal.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { onMounted } from 'vue'
definePageMeta({ layout: 'account', middleware: ['auth'] })
const { addresses, loading, fetchAll, remove } = useAddresses()
const ui = useUiStore()
onMounted(fetchAll)
</script>

<template>
  <div class="page">
<h1>Adreslerim</h1><BaseButton @click="ui.openModal('address')">Adres ekle</BaseButton><BaseSpinner v-if="loading" />
<EmptyState v-else-if="!addresses.length" title="Adres yok" message="Henüz adres eklemediniz." />
<div v-for="a in addresses" :key="a.id" class="card"><strong>{{ a.title }}</strong><p>{{ a.line }}, {{ a.district }}/{{ a.city }}</p><div class="row"><BaseButton size="sm" variant="outline" @click="ui.openModal('address', { address: a })">Düzenle</BaseButton><BaseButton size="sm" variant="outline" @click="remove(a.id)">Sil</BaseButton></div></div>
<AddressModal @saved="fetchAll" />
  </div>
</template>
