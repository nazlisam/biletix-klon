<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import { ref } from 'vue'
import { email, minLength, required } from '~/utils/validators'
definePageMeta({ layout: 'auth', middleware: ['guest'] })
const { resetPassword, loading } = useAuth()
const { values, errors, validate } = useFormValidation({ email: '' }, { email: [required(), email()] })
const message = ref('')
async function submit() {
  if (!validate()) return
  message.value = ''
  try { await resetPassword(values.email) } catch (e) { message.value = e instanceof Error ? e.message : 'İşlem başarısız' }
}
useSeoMeta({ title: 'Şifre sıfırlama – Biletix Klon', description: 'Şifre sıfırlama sayfası', ogTitle: 'Şifre sıfırlama', robots: 'noindex' })
</script>

<template>
  <div class="page">
<h1>Şifre sıfırlama</h1>
<form class="stack" novalidate @submit.prevent="submit">
<FormField v-slot="{ id }" label="E-posta" :error="errors.email"><BaseInput :id="id" v-model="values.email" type="email" :error="!!errors.email" /></FormField>
<p v-if="message" role="alert">{{ message }}</p>
<BaseButton type="submit" :loading="loading">Şifre sıfırlama</BaseButton>
</form>
<NuxtLink to="/login">Girişe dön</NuxtLink>
  </div>
</template>
