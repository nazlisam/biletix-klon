import { computed, onMounted, onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

// Sepet store'u + toast + çekmece + bilet tutma süresi geri sayımı
export function useCart() {
  const cart = useCartStore()
  const ui = useUiStore()
  const toast = useToast()
  const { items, totalQuantity, subtotal, serviceFee, total, isEmpty, expiresAt } = storeToRefs(cart)

  function addToCart(input: Parameters<typeof cart.addItem>[0], openDrawer = true) {
    cart.addItem(input)
    toast.success('Sepete eklendi')
    if (openDrawer) ui.openDrawer('mini-cart')
  }

  function removeFromCart(id: string) {
    cart.removeItem(id)
    toast.info('Sepetten çıkarıldı')
  }

  // Geri sayım (saniye); süre dolunca sepet temizlenir
  const remainingSeconds = ref(0)
  let timer: ReturnType<typeof setInterval> | null = null
  const countdown = computed(() => {
    const s = remainingSeconds.value
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  })

  function tick() {
    if (!expiresAt.value) { remainingSeconds.value = 0; return }
    remainingSeconds.value = Math.max(0, Math.floor((new Date(expiresAt.value).getTime() - Date.now()) / 1000))
    if (remainingSeconds.value === 0 && cart.checkExpiry()) toast.error('Bilet tutma süreniz doldu, sepet temizlendi')
  }

  onMounted(() => { tick(); timer = setInterval(tick, 1000) })
  onUnmounted(() => { if (timer) clearInterval(timer) })

  return {
    items, totalQuantity, subtotal, serviceFee, total, isEmpty,
    addToCart, removeFromCart, updateQuantity: cart.updateQuantity, clear: cart.clear,
    remainingSeconds, countdown
  }
}
