<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import AddressModal, { type AddressPayload } from '~/components/organisms/AddressModal.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import type { Address } from '~/types'

definePageMeta({
  layout: 'checkout',
  middleware: ['auth', 'cart-not-empty'],
  checkoutStep: 'address',
})

const state = useState('checkout', () => ({ addressId: '', delivery: 'eticket' }))
const { addresses, loading, fetchAll, add } = useAddresses()

const modalOpen = ref(false)
const saving = ref(false)
const errorMsg = ref('')

function addressLine(a: Address & { line?: string; address?: string }): string {
  return a.line ?? a.address ?? ''
}

watch(
  addresses,
  (list) => {
    if (!list.length) {
      state.value.addressId = ''
      return
    }
    if (!list.some((a) => a.id === state.value.addressId)) {
      state.value.addressId = list[0].id
    }
  },
  { immediate: true },
)

async function handleSaveAddress(payload: AddressPayload) {
  errorMsg.value = ''
  saving.value = true
  try {
    const created = await add({
      title: payload.title,
      country: payload.country,
      city: payload.city,
      district: payload.district,
      line: payload.address,
      type: payload.type,
    } as Parameters<typeof add>[0])

    if (payload.copyToBilling && payload.type === 'shipping') {
      await add({
        title: `${payload.title} (Fatura)`,
        country: payload.country,
        city: payload.city,
        district: payload.district,
        line: payload.address,
        type: 'billing',
      } as Parameters<typeof add>[0])
    }

    if (created?.id) {
      state.value.addressId = created.id
    }
    await fetchAll()
    modalOpen.value = false
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Adres kaydedilemedi.'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    await fetchAll()
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Adresler yüklenemedi.'
  }
})
</script>

<template>
  <section class="page">
    <div class="page__head">
      <div>
        <h1 class="page__title">Adres seçimi</h1>
        <p class="page__sub">Bilet ve sipariş bilgileriniz için kayıtlı bir adres seçin veya yeni adres ekleyin.</p>
      </div>
      <BaseButton variant="outline" :disabled="saving" @click="modalOpen = true">
        + Adres ekle
      </BaseButton>
    </div>

    <p v-if="errorMsg" class="page__error" role="alert">{{ errorMsg }}</p>

    <BaseSpinner v-if="loading" />

    <EmptyState
      v-else-if="!addresses.length"
      title="Kayıtlı adres yok"
      message="Devam etmek için adres ekleyin."
    />

    <div v-else class="addr-list">
      <label
        v-for="a in addresses"
        :key="a.id"
        class="addr-row"
        :class="{ 'is-selected': state.addressId === a.id }"
      >
        <BaseRadio
          v-model="state.addressId"
          :value="a.id"
          :label="`${a.title} – ${addressLine(a)}, ${a.district}/${a.city}`"
        />
      </label>
    </div>

    <div class="row">
      <BaseButton variant="outline" :disabled="saving" @click="modalOpen = true">
        Adres ekle
      </BaseButton>
      <BaseButton :disabled="!state.addressId || saving" to="/checkout/delivery">
        Devam
      </BaseButton>
    </div>

    <AddressModal
      :open="modalOpen"
      type="shipping"
      modal-title="Yeni Adres Ekle"
      @close="modalOpen = false"
      @save="handleSaveAddress"
    />
  </section>
</template>

<style scoped>
.page {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 28px;
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05);
}

.page__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid #eef2f7;
}

.page__title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
}

.page__sub {
  margin: 6px 0 0;
  color: #6b7280;
  font-size: 0.94rem;
}

.page__error {
  margin: 16px 0 0;
  padding: 10px 14px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  font-weight: 600;
}

.addr-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
}

.addr-row {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border: 1px solid #dbe2ea;
  border-radius: 10px;
  cursor: pointer;
  background: #fff;
}

.addr-row.is-selected {
  border-color: #0057d9;
  background: #f3f8ff;
}

.row {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #eef2f7;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>