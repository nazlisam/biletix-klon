// Ödeme adımları: sepet boşsa (ya da süresi dolduysa) sepete yönlendirir.
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  const cart = useCartStore()
  cart.checkExpiry()
  if (cart.isEmpty) return navigateTo('/cart')
})
