import { watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

// Firebase eklentisinden SONRA çalışır (alfabetik sıra: firebase < init).
// Oturum durumunu dinler; giriş/çıkışta sepet ve favorileri senkronlar.
export default defineNuxtPlugin(() => {
  const auth = useAuthStore()
  const cart = useCartStore()
  const favorites = useFavoritesStore()

  cart.loadLocal()
  auth.init()

  watch(
    () => auth.user?.uid ?? null,
    async (uid) => {
      if (uid) {
        await Promise.all([cart.syncWithUser(uid), favorites.load(uid)])
      } else {
        cart.reset()
        favorites.reset()
      }
    },
    { immediate: true }
  )
})
