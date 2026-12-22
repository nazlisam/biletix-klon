import { storeToRefs } from 'pinia'
import type { LoginForm, RegisterForm } from '~/types'

// ?redirect= parametresi yalnızca site içi yol ise kabul edilir (open redirect koruması)
function safeRedirect(value: unknown): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export function useAuth() {
  const store = useAuthStore()
  const ui = useUiStore()
  const route = useRoute()
  const toast = useToast()
  const { user, isLoggedIn, loading } = storeToRefs(store)

  async function login(form: LoginForm, options: { redirect?: boolean } = { redirect: true }) {
    await store.login(form)
    toast.success('Giriş yapıldı')
    ui.closeModal()
    if (options.redirect) await navigateTo(safeRedirect(route.query.redirect))
  }

  async function register(form: RegisterForm) {
    await store.register(form)
    toast.success('Hesabınız oluşturuldu')
    await navigateTo(safeRedirect(route.query.redirect))
  }

  async function logout() {
    await store.logout()
    toast.info('Çıkış yapıldı')
    await navigateTo('/')
  }

  async function resetPassword(email: string) {
    await store.resetPassword(email)
    toast.success('Şifre sıfırlama bağlantısı e-postanıza gönderildi')
  }

  return { user, isLoggedIn, loading, login, register, logout, resetPassword }
}
