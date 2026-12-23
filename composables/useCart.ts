import { computed, onMounted, onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useCartStore, type NewCartItem } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'

// Sepet store'u + toast + çekmece + bilet tutma süresi geri sayımı
export function useCart() {
  const cart = useCartStore()
  const ui = useUiStore()
  const toast = useToast()
  const { items, totalQuantity, subtotal, serviceFee, total, isEmpty, expiresAt } = storeToRefs(cart)

  function addToCart(input: NewCartItem, openDrawer = true) {
    cart.checkExpiry()
    cart.addItem(input)
    toast.success('Sepete eklendi')
    if (openDrawer) ui.openDrawer('mini-cart')
  }

  function removeFromCart(id: string) {
    cart.removeItem(id)
    toast.info('Sepetten çıkarıldı')
  }

  function updateQuantity(id: string, quantity: number) {
    cart.updateQuantity(id, quantity)
  }

  async function clear() {
    await cart.clear()
  }

  // Geri sayım (saniye); süre dolunca sepet temizlenir
  const remainingSeconds = ref(0)
  let timer: ReturnType<typeof setInterval> | null = null
  const countdown = computed(() => {
    const s = remainingSeconds.value
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  })

  function tick() {
    if (!expiresAt.value || isEmpty.value) {
      remainingSeconds.value = 0
      return
    }
    remainingSeconds.value = Math.max(0, Math.floor((new Date(expiresAt.value).getTime() - Date.now()) / 1000))
    if (remainingSeconds.value === 0 && cart.checkExpiry()) {
      toast.error('Bilet tutma süreniz doldu, sepet temizlendi')
    }
  }

  onMounted(() => {
    tick()
    timer = setInterval(tick, 1000)
  })

  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })

  return {
    items,
    totalQuantity,
    subtotal,
    serviceFee,
    total,
    isEmpty,
    expiresAt,
    addToCart,
    removeFromCart,
    updateQuantity,
    clear,
    remainingSeconds,
    countdown,
  }
}