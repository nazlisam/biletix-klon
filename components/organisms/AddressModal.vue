<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

export interface AddressPayload {
  type: 'shipping' | 'billing'
  country: string
  city: string
  district: string
  address: string
  title: string
  copyToBilling: boolean
}

const props = withDefaults(
  defineProps<{
    open: boolean
    type?: 'shipping' | 'billing'
    modalTitle?: string
  }>(),
  {
    type: 'shipping',
    modalTitle: 'Yeni Adres Ekle',
  },
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', payload: AddressPayload): void
}>()

const locations: Record<string, string[]> = {
  Bursa: ['Nilüfer', 'Osmangazi', 'Yıldırım', 'Gemlik', 'Mudanya'],
  Yalova: ['Merkez', 'Çınarcık', 'Termal', 'Altınova'],
  İstanbul: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Bakırköy'],
  Ankara: ['Çankaya', 'Yenimahalle', 'Keçiören', 'Gölbaşı'],
  İzmir: ['Konak', 'Karşıyaka', 'Bornova', 'Buca'],
}

const form = reactive({
  country: 'Türkiye',
  city: '',
  district: '',
  address: '',
  title: '',
  copyToBilling: false,
})

const validationError = ref('')

const cities = computed(() => Object.keys(locations))
const districts = computed(() => (form.city ? locations[form.city] ?? [] : []))

watch(
  () => form.city,
  (val) => {
    if (!locations[val]?.includes(form.district)) {
      form.district = ''
    }
    validationError.value = ''
  },
)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      form.country = 'Türkiye'
      form.city = ''
      form.district = ''
      form.address = ''
      form.title = ''
      form.copyToBilling = false
      validationError.value = ''
    }
  },
)

function submit() {
  validationError.value = ''

  if (!form.city) {
    validationError.value = 'Lütfen bir il seçin.'
    return
  }
  if (!form.district) {
    validationError.value = 'Lütfen bir ilçe seçin.'
    return
  }
  if (!form.address.trim()) {
    validationError.value = 'Lütfen adres detayını girin.'
    return
  }
  if (!form.title.trim()) {
    validationError.value = 'Lütfen bu adrese bir ad verin.'
    return
  }

  emit('save', {
    type: props.type,
    country: form.country,
    city: form.city,
    district: form.district,
    address: form.address.trim(),
    title: form.title.trim(),
    copyToBilling: form.copyToBilling,
  })
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="addr-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
      <div class="addr-modal">
        <div class="addr-modal__head">
          <h2 class="addr-modal__title">{{ modalTitle }}</h2>
          <button type="button" class="addr-modal__close" aria-label="Kapat" @click="emit('close')">
            ✕
          </button>
        </div>

        <form class="addr-modal__form" novalidate @submit.prevent="submit">
          <p class="addr-modal__section">Adres Bilgileri</p>

          <div class="addr-grid-2">
            <label class="addr-field addr-field--select">
              <span class="addr-field__label addr-field__label--accent">ÜLKE*</span>
              <select v-model="form.country">
                <option value="Türkiye">Türkiye</option>
                <option value="KKTC">KKTC</option>
              </select>
            </label>

            <label class="addr-field addr-field--select">
              <span class="addr-field__label" :class="{ 'addr-field__label--accent': form.city }">İL*</span>
              <select v-model="form.city">
                <option value="">Seçiniz</option>
                <option v-for="c in cities" :key="c" :value="c">{{ c }}</option>
              </select>
            </label>
          </div>

          <label class="addr-field addr-field--select">
            <span class="addr-field__label" :class="{ 'addr-field__label--accent': form.district }">İLÇE*</span>
            <select v-model="form.district" :disabled="!form.city">
              <option value="">{{ form.city ? 'Seçiniz' : 'Önce il seçin' }}</option>
              <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
            </select>
          </label>

          <div class="addr-textarea-wrap">
            <label class="addr-field addr-field--textarea">
              <textarea
                v-model="form.address"
                rows="3"
                maxlength="200"
                placeholder="Adres*"
              />
            </label>
            <span class="addr-counter">{{ form.address.length }} / 200</span>
          </div>

          <label class="addr-field">
            <input v-model="form.title" type="text" placeholder="Bu adrese bir ad verin*">
          </label>

          <label v-if="type === 'shipping'" class="addr-check">
            <input v-model="form.copyToBilling" type="checkbox">
            <span>Bu adresi fatura bilgilerimde de kullan</span>
          </label>

          <p v-if="validationError" class="addr-error" role="alert">{{ validationError }}</p>

          <button type="submit" class="addr-submit">Kaydet</button>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.addr-backdrop {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(15, 23, 42, 0.5);
  display: grid;
  place-items: center;
  padding: 16px;
}

.addr-modal {
  width: 100%;
  max-width: 560px;
  background: #fff;
  border-radius: 14px;
  padding: 24px 28px 28px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.22);
}

.addr-modal__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.addr-modal__title {
  margin: 0;
  font-size: 1.45rem;
  font-weight: 500;
  color: #1f2937;
}

.addr-modal__close {
  background: none;
  border: 0;
  color: #0066e6;
  font-size: 1.35rem;
  line-height: 1;
  cursor: pointer;
  padding: 4px;
}

.addr-modal__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.addr-modal__section {
  margin: 0;
  font-size: 0.95rem;
  color: #4b5563;
}

.addr-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.addr-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  border: 1px solid #d4dae3;
  border-radius: 10px;
  padding: 9px 14px;
  background: #fff;
}

.addr-field__label {
  font-size: 0.78rem;
  color: #6b7280;
}

.addr-field__label--accent {
  color: #0066e6;
  font-weight: 600;
}

.addr-field select,
.addr-field input,
.addr-field textarea {
  width: 100%;
  border: 0;
  outline: none;
  font: inherit;
  color: #1f2937;
  background: transparent;
}

.addr-field input,
.addr-field select {
  padding: 2px 0;
}

.addr-field textarea {
  resize: none;
  padding: 6px 0;
}

.addr-textarea-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.addr-counter {
  align-self: flex-end;
  font-size: 0.85rem;
  color: #6b7280;
}

.addr-check {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.95rem;
  color: #1f2937;
  cursor: pointer;
  margin-top: 4px;
}

.addr-check input[type='checkbox'] {
  width: 18px;
  height: 18px;
  accent-color: #0066e6;
}

.addr-error {
  margin: 0;
  color: #dc2626;
  font-size: 0.9rem;
  font-weight: 600;
}

.addr-submit {
  margin-top: 4px;
  width: 100%;
  border: 0;
  border-radius: 10px;
  padding: 14px 20px;
  background: #0066e6;
  color: #fff;
  font: inherit;
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
}

.addr-submit:hover {
  background: #0052ba;
}

@media (max-width: 600px) {
  .addr-grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>