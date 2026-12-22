<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import { ref } from 'vue'
import { email, minLength, required } from '~/utils/validators'
definePageMeta({ layout: 'auth', middleware: ['guest'] })
const { login, loading } = useAuth()
const { values, errors, validate } = useFormValidation({ email: '', password: '' }, { email: [required(), email()], password: [required(), minLength(6)] })
const message = ref('')
async function submit() {
  if (!validate()) return
  message.value = ''
  try { await login({ ...values }) } catch (e) { message.value = e instanceof Error ? e.message : 'İşlem başarısız' }
}
useSeoMeta({ title: 'Giriş – Biletix Klon', description: 'Giriş sayfası', ogTitle: 'Giriş', robots: 'noindex' })
</script>

<template>
  <div class="page">
<h1>Giriş</h1>
<form class="stack" novalidate @submit.prevent="submit">
<FormField v-slot="{ id }" label="E-posta" :error="errors.email"><BaseInput :id="id" v-model="values.email" type="email" :error="!!errors.email" /></FormField>
<FormField v-slot="{ id }" label="Şifre" :error="errors.password"><BaseInput :id="id" v-model="values.password" type="password" :error="!!errors.password" /></FormField>
<p v-if="message" role="alert">{{ message }}</p>
<BaseButton type="submit" :loading="loading">Giriş</BaseButton>
</form>
<NuxtLink to="/register">Kayıt ol</NuxtLink>
<NuxtLink to="/forgot-password">Şifremi unuttum</NuxtLink>
  </div>
</template>
