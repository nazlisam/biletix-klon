<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AddressModal, { type AddressPayload } from '~/components/organisms/AddressModal.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useAuthStore } from '~/stores/auth'
import type { Address } from '~/types'

definePageMeta({ layout: 'account', middleware: ['auth'] })

const { addresses, loading, fetchAll, add, update, remove } = useAddresses()
const auth = useAuthStore()
const ui = useUiStore()

onMounted(fetchAll)

const editingAddress = ref<Address | null>(null)
const isAddressModalOpen = computed(() => ui.modal === 'address')

const modalType = computed<'shipping' | 'billing'>(
  () => 'shipping',
)

function openCreateModal() {
  editingAddress.value = null
  ui.openModal('address')
}

function openEditModal(address: Address) {
  editingAddress.value = address
  ui.openModal('address')
}

function closeModal() {
  editingAddress.value = null
  ui.closeModal()
}

async function handleSave(payload: AddressPayload) {
  const input = {
    title: payload.title,
    fullName: auth.user?.displayName?.trim() || auth.user?.email || 'Kullanıcı',
    phone: editingAddress.value?.phone ?? '',
    city: payload.city,
    district: payload.district,
    line: payload.address,
  }

  if (editingAddress.value?.id) {
    await update(editingAddress.value.id, input)
  } else {
    await add(input)
  }

  closeModal()
  await fetchAll()
}
</script>

<template>
  <div class="page">
    <h1>Adreslerim</h1>
    <BaseButton @click="openCreateModal">Adres ekle</BaseButton>
    <BaseSpinner v-if="loading" />
    <EmptyState v-else-if="!addresses.length" title="Adres yok" message="Henüz adres eklemediniz." />
    <div v-for="a in addresses" :key="a.id" class="card">
      <strong>{{ a.title }}</strong>
      <p>{{ a.line }}, {{ a.district }}/{{ a.city }}</p>
      <div class="row">
        <BaseButton size="sm" variant="outline" @click="openEditModal(a)">Düzenle</BaseButton>
        <BaseButton size="sm" variant="outline" @click="remove(a.id)">Sil</BaseButton>
      </div>
    </div>
    <AddressModal
      :open="isAddressModalOpen"
      :type="modalType"
      @close="closeModal"
      @save="handleSave"
    />
  </div>
</template>