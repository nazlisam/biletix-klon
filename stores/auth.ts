import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser
} from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import type { LoginForm, RegisterForm, User } from '~/types'

const ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı',
  'auth/user-not-found': 'Bu e-posta ile kayıtlı kullanıcı yok',
  'auth/wrong-password': 'E-posta veya şifre hatalı',
  'auth/email-already-in-use': 'Bu e-posta zaten kayıtlı',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı',
  'auth/invalid-email': 'Geçersiz e-posta adresi',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı, biraz sonra tekrar deneyin',
  'auth/network-request-failed': 'Ağ hatası, bağlantınızı kontrol edin'
}

function toMessage(e: unknown): Error {
  const code = typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : ''
  return new Error(ERRORS[code] ?? 'Beklenmeyen bir hata oluştu')
}

function mapUser(fb: FirebaseUser): User {
  return {
    uid: fb.uid,
    email: fb.email ?? '',
    displayName: fb.displayName ?? fb.email?.split('@')[0] ?? 'Kullanıcı',
    ...(fb.phoneNumber ? { phone: fb.phoneNumber } : {}),
    createdAt: fb.metadata.creationTime ? new Date(fb.metadata.creationTime).toISOString() : new Date().toISOString()
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const initialized = ref(false)
  const loading = ref(false)
  const isLoggedIn = computed(() => user.value !== null)

  // Middleware'lerin oturum durumu belli olana kadar beklemesi için
  let resolveReady: () => void = () => {}
  const readyPromise = new Promise<void>((resolve) => { resolveReady = resolve })
  const ready = () => readyPromise

  let unsubscribe: (() => void) | null = null
  function init() {
    if (unsubscribe) return
    const { auth } = useFirebase()
    unsubscribe = onAuthStateChanged(auth, (fb) => {
      user.value = fb ? mapUser(fb) : null
      initialized.value = true
      resolveReady()
    })
  }

  async function login(form: LoginForm) {
    loading.value = true
    try {
      const { auth } = useFirebase()
      await signInWithEmailAndPassword(auth, form.email, form.password)
    } catch (e) {
      throw toMessage(e)
    } finally {
      loading.value = false
    }
  }

  async function register(form: RegisterForm) {
    loading.value = true
    try {
      const { auth, db } = useFirebase()
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password)
      await updateProfile(cred.user, { displayName: form.displayName })
      const profile = { ...mapUser(cred.user), displayName: form.displayName }
      user.value = profile
      await setDoc(doc(db, 'users', cred.user.uid), profile)
    } catch (e) {
      throw toMessage(e)
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    const { auth } = useFirebase()
    await signOut(auth)
  }

  async function resetPassword(emailAddress: string) {
    try {
      const { auth } = useFirebase()
      await sendPasswordResetEmail(auth, emailAddress)
    } catch (e) {
      throw toMessage(e)
    }
  }

  return { user, initialized, loading, isLoggedIn, ready, init, login, register, logout, resetPassword }
})
