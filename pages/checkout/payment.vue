<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import CheckoutSummary from '~/components/organisms/CheckoutSummary.vue'
import FormField from '~/components/molecules/FormField.vue'
import { ref } from 'vue'
import { cardExpiry, cvc, required } from '~/utils/validators'

definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'], checkoutStep: 'payment' })

const state = useState('checkout', () => ({ addressId: '', delivery: 'eticket' }))
const { createOrder } = useOrders()

const cardNumberRule = (val: string) => {
  const digits = val.replace(/\D/g, '')
  return digits.length >= 13 && digits.length <= 19 ? true : 'Geçerli bir kart numarası girin'
}

const { values, errors, validate } = useFormValidation(
  { cardHolder: '', cardNumber: '', expiry: '', cvc: '' },
  {
    cardHolder: [required()],
    cardNumber: [required(), cardNumberRule],
    expiry: [required(), cardExpiry()],
    cvc: [required(), cvc()],
  },
)

const fields = [
  ['cardHolder', 'Kart sahibi'],
  ['cardNumber', 'Kart numarası'],
  ['expiry', 'Son kullanma (AA/YY)'],
  ['cvc', 'CVC'],
] as const

const busy = ref(false)
const message = ref('')

async function pay() {
  if (!validate()) return
  busy.value = true
  message.value = ''
  try {
    const order = await createOrder(
      { ...values, cardNumber: values.cardNumber.replace(/\D/g, '') },
      state.value.addressId,
    )
    await navigateTo(`/checkout/success?id=${order.id}`)
  } catch (e) {
    message.value = e instanceof Error ? e.message : 'Ödeme başarısız'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page">
    <h1>Ödeme (simülasyon)</h1>
    <form class="stack" novalidate @submit.prevent="pay">
      <FormField v-for="[k, l] in fields" :key="k" v-slot="{ id }" :label="l" :error="errors[k]">
        <BaseInput :id="id" v-model="values[k]" :error="!!errors[k]" />
      </FormField>
      <p v-if="message" role="alert">{{ message }}</p>
      <BaseButton type="submit" :loading="busy">Ödemeyi tamamla</BaseButton>
    </form>
    <CheckoutSummary />
  </div>
</template>