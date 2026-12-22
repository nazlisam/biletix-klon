<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import FormField from '~/components/molecules/FormField.vue'
import { useAddresses } from '~/composables/useAddresses'
import { useFormValidation } from '~/composables/useFormValidation'
import { useUiStore } from '~/stores/ui'
import { TR_CITIES } from '~/utils/cities'
import { minLength, phoneTR, required } from '~/utils/validators'
import type { Address } from '~/types'

// ui.openModal('address', { address }) ile açılır; address verilirse düzenleme kipidir.
const emit = defineEmits<{ saved: [] }>()
const ui = useUiStore()
const { add, update } = useAddresses()
const open = computed(() => ui.modal === 'address')
const editing = computed(() => (ui.modalPayload?.address as Address | undefined) ?? null)
const saving = ref(false)
const serverError = ref('')
const cityOptions = TR_CITIES.map((c) => ({ value: c, label: c }))

const blank = { title: '', fullName: '', phone: '', city: '', district: '', line: '', postalCode: '' }
const { values, errors, validate, reset } = useFormValidation(blank, {
  title: [required()],
  fullName: [required(), minLength(3)],
  phone: [required(), phoneTR()],
  city: [required('Şehir seçin')],
  district: [required()],
  line: [required(), minLength(10, 'Adres en az 10 karakter olmalı')]
})

watch(open, (isOpen) => {
  if (!isOpen) return
  reset()
  serverError.value = ''
  const a = editing.value
  if (a) Object.assign(values, { title: a.title, fullName: a.fullName, phone: a.phone, city: a.city, district: a.district, line: a.line, postalCode: a.postalCode ?? '' })
}, { immediate: true })

async function submit() {
  serverError.value = ''
  if (!validate()) return
  saving.value = true
  try {
    const { postalCode, ...rest } = values
    const input = postalCode.trim() ? { ...rest, postalCode: postalCode.trim() } : rest
    if (editing.value) await update(editing.value.id, input)
    else await add(input)
    ui.pushToast('success', editing.value ? 'Adres güncellendi' : 'Adres eklendi')
    ui.closeModal()
    emit('saved')
  } catch (e) {
    serverError.value = e instanceof Error ? e.message : 'Adres kaydedilemedi'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseOverlay :open="open" @close="ui.closeModal()">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="addr-title">
      <header class="modal__head">
        <h2 id="addr-title" class="modal__title">{{ editing ? 'Adresi düzenle' : 'Yeni adres ekle' }}</h2>
        <BaseButton variant="ghost" size="sm" aria-label="Kapat" @click="ui.closeModal()"><BaseIcon name="close" /></BaseButton>
      </header>
      <form class="modal__form" novalidate @submit.prevent="submit">
        <FormField label="Adres başlığı" :error="errors.title" required v-slot="{ id, invalid }">
          <BaseInput :id="id" v-model="values.title" placeholder="Ev, İş…" :invalid="invalid" />
        </FormField>
        <FormField label="Ad soyad" :error="errors.fullName" required v-slot="{ id, invalid }">
          <BaseInput :id="id" v-model="values.fullName" autocomplete="name" :invalid="invalid" />
        </FormField>
        <FormField label="Telefon" :error="errors.phone" required v-slot="{ id, invalid }">
          <BaseInput :id="id" v-model="values.phone" type="tel" autocomplete="tel" placeholder="05xx xxx xx xx" :invalid="invalid" />
        </FormField>
        <div class="modal__row">
          <FormField label="Şehir" :error="errors.city" required v-slot="{ id, invalid }">
            <BaseSelect :id="id" v-model="values.city" :options="cityOptions" placeholder="Seçin" :invalid="invalid" />
          </FormField>
          <FormField label="İlçe" :error="errors.district" required v-slot="{ id, invalid }">
            <BaseInput :id="id" v-model="values.district" :invalid="invalid" />
          </FormField>
        </div>
        <FormField label="Adres" :error="errors.line" required v-slot="{ id, invalid }">
          <BaseInput :id="id" v-model="values.line" autocomplete="street-address" :invalid="invalid" />
        </FormField>
        <FormField label="Posta kodu" v-slot="{ id }">
          <BaseInput :id="id" v-model="values.postalCode" autocomplete="postal-code" />
        </FormField>
        <p v-if="serverError" class="modal__error" role="alert">{{ serverError }}</p>
        <div class="modal__actions">
          <BaseButton variant="ghost" @click="ui.closeModal()">Vazgeç</BaseButton>
          <BaseButton type="submit" :loading="saving">Kaydet</BaseButton>
        </div>
      </form>
    </div>
  </BaseOverlay>
</template>

<style scoped>
.modal { width: min(520px, calc(100% - 32px)); max-height: calc(100% - 32px); overflow-y: auto; background: var(--color-bg); border-radius: var(--radius-lg); box-shadow: var(--shadow); }
.modal__head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px 0; }
.modal__title { margin: 0; font-size: 1.25rem; }
.modal__form { display: flex; flex-direction: column; gap: 14px; padding: 16px 20px 20px; }
.modal__row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.modal__actions { display: flex; justify-content: flex-end; gap: 8px; }
.modal__error { margin: 0; padding: 8px 12px; font-size: 0.875rem; color: var(--color-danger); background: var(--color-danger-soft); border-radius: var(--radius); }
</style>
