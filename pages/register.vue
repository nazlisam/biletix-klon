<script setup lang="ts">
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import { ref } from 'vue'
import { email, minLength, mustBeTrue, required } from '~/utils/validators'
definePageMeta({ layout: 'auth', middleware: ['guest'] })
const { register, loading } = useAuth()
const { values, errors, validate } = useFormValidation({ displayName: '', email: '', password: '', passwordConfirm: '', acceptTerms: false }, { displayName: [required()], email: [required(), email()], password: [required(), minLength(6)], passwordConfirm: [required()], acceptTerms: [mustBeTrue()] })
const message = ref('')
async function submit() {
  if (!validate()) return
  message.value = ''
  if (values.password !== values.passwordConfirm) { message.value = 'Şifreler eşleşmiyor'; return }
  try { await register({ ...values }) } catch (e) { message.value = e instanceof Error ? e.message : 'İşlem başarısız' }
}
useSeoMeta({ title: 'Kayıt – Biletix Klon', description: 'Kayıt sayfası', ogTitle: 'Kayıt', robots: 'noindex' })
</script>

<template>
  <div class="page">
<h1>Kayıt</h1>
<form class="stack" novalidate @submit.prevent="submit">
<FormField v-slot="{ id }" label="Ad soyad" :error="errors.displayName"><BaseInput :id="id" v-model="values.displayName" type="text" :error="!!errors.displayName" /></FormField>
<FormField v-slot="{ id }" label="E-posta" :error="errors.email"><BaseInput :id="id" v-model="values.email" type="email" :error="!!errors.email" /></FormField>
<FormField v-slot="{ id }" label="Şifre" :error="errors.password"><BaseInput :id="id" v-model="values.password" type="password" :error="!!errors.password" /></FormField>
<FormField v-slot="{ id }" label="Şifre tekrar" :error="errors.passwordConfirm"><BaseInput :id="id" v-model="values.passwordConfirm" type="password" /></FormField>
<BaseCheckbox v-model="values.acceptTerms">Kullanım koşullarını kabul ediyorum</BaseCheckbox>
<p v-if="errors.acceptTerms" role="alert">{{ errors.acceptTerms }}</p>
<p v-if="message" role="alert">{{ message }}</p>
<BaseButton type="submit" :loading="loading">Kayıt</BaseButton>
</form>
<NuxtLink to="/login">Giriş yap</NuxtLink>
  </div>
</template>
