<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import FormField from '~/components/molecules/FormField.vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useUiStore } from '~/stores/ui'
import { email as emailRule, minLength, required } from '~/utils/validators'

const ui = useUiStore()
const { login, loading } = useAuth()
const open = computed(() => ui.modal === 'login')
const serverError = ref('')

const { values, errors, validate, validateField, reset } = useFormValidation(
  { email: '', password: '' },
  { email: [required(), emailRule()], password: [required(), minLength(6)] }
)

watch(open, (isOpen) => { if (isOpen) { reset(); serverError.value = '' } })

async function submit() {
  serverError.value = ''
  if (!validate()) return
  try {
    await login(values, { redirect: false })
  } catch (e) {
    serverError.value = e instanceof Error ? e.message : 'Giriş yapılamadı'
  }
}
</script>

<template>
  <BaseOverlay :open="open" @close="ui.closeModal()">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <header class="modal__head">
        <h2 id="login-title" class="modal__title">Giriş yap</h2>
        <BaseButton variant="ghost" size="sm" aria-label="Kapat" @click="ui.closeModal()"><BaseIcon name="close" /></BaseButton>
      </header>
      <form class="modal__form" novalidate @submit.prevent="submit">
        <FormField label="E-posta" :error="errors.email" v-slot="{ id, invalid, describedBy }">
          <BaseInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" @blur="validateField('email')" />
        </FormField>
        <FormField label="Şifre" :error="errors.password" v-slot="{ id, invalid, describedBy }">
          <BaseInput :id="id" v-model="values.password" type="password" autocomplete="current-password" :invalid="invalid" :aria-describedby="describedBy" @blur="validateField('password')" />
        </FormField>
        <p v-if="serverError" class="modal__error" role="alert">{{ serverError }}</p>
        <BaseButton type="submit" block :loading="loading">Giriş yap</BaseButton>
      </form>
      <footer class="modal__foot">
        <BaseButton to="/forgot-password" variant="ghost" size="sm" @click="ui.closeModal()">Şifremi unuttum</BaseButton>
        <BaseButton to="/register" variant="ghost" size="sm" @click="ui.closeModal()">Üye ol</BaseButton>
      </footer>
    </div>
  </BaseOverlay>
</template>

<style scoped>
.modal { width: min(420px, calc(100% - 32px)); background: var(--color-bg); border-radius: var(--radius-lg); box-shadow: var(--shadow); }
.modal__head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px 0; }
.modal__title { margin: 0; font-size: 1.25rem; }
.modal__form { display: flex; flex-direction: column; gap: 14px; padding: 16px 20px; }
.modal__error { margin: 0; padding: 8px 12px; font-size: 0.875rem; color: var(--color-danger); background: var(--color-danger-soft); border-radius: var(--radius); }
.modal__foot { display: flex; justify-content: space-between; padding: 0 12px 12px; }
</style>
