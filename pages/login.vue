<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import { ref } from 'vue'
import { email, minLength, required } from '~/utils/validators'

definePageMeta({ layout: 'auth', middleware: ['guest'] })

const { login, loading } = useAuth()
const { values, errors, validate } = useFormValidation(
  { email: '', password: '' },
  {
    email: [required(), email()],
    password: [required(), minLength(6)],
  }
)

const message = ref('')
const showPassword = ref(false)

async function submit() {
  if (!validate()) return
  message.value = ''
  try {
    await login({ ...values })
  } catch (e) {
    message.value = e instanceof Error ? e.message : 'İşlem başarısız'
  }
}

useSeoMeta({
  title: 'Giriş – Biletix Klon',
  description: 'Giriş sayfası',
  ogTitle: 'Giriş',
  robots: 'noindex',
})
</script>

<template>
  <section class="auth-card">
    <h1 class="auth-title">Giriş</h1>

    <form class="auth-stack" novalidate @submit.prevent="submit">
      <FormField v-slot="{ id }" label="E-posta" :error="errors.email">
        <BaseInput
          :id="id"
          v-model="values.email"
          type="email"
          autocomplete="email"
          :error="!!errors.email"
        />
      </FormField>

      <FormField v-slot="{ id }" label="Şifre" :error="errors.password">
        <div class="password-wrap">
          <BaseInput
            :id="id"
            v-model="values.password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            :error="!!errors.password"
          />
          <button
            type="button"
            class="password-toggle"
            @click="showPassword = !showPassword"
          >
            {{ showPassword ? 'Gizle' : 'Göster' }}
          </button>
        </div>
      </FormField>

      <p v-if="message" class="auth-error" role="alert">{{ message }}</p>

      <BaseButton type="submit" class="auth-submit" :loading="loading">
        Giriş
      </BaseButton>
    </form>

    <div class="auth-links">
      <NuxtLink to="/register">Kayıt ol</NuxtLink>
      <NuxtLink to="/forgot-password">Şifremi unuttum</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 340px;
}

.auth-title {
  font-size: 28px;
  font-weight: 700;
  color: #262626;
  margin: 0 0 24px;
}

.auth-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.password-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrap :deep(input) {
  padding-right: 64px;
}

.password-toggle {
  position: absolute;
  right: 12px;
  background: none;
  border: 0;
  color: #6b7280;
  font-size: 12px;
  cursor: pointer;
}

.auth-error {
  color: #dc2626;
  font-size: 13px;
  margin: 0;
}

.auth-submit :deep(button),
.auth-submit {
  width: 100%;
  border-radius: 999px;
}

.auth-links {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  font-size: 13px;
}

.auth-links a {
  color: #4b5563;
  text-decoration: none;
}

.auth-links a:hover {
  color: #026cdf;
}
</style>