// Giriş gerektiren sayfalar: giriş yoksa /login'e yönlendirir.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return // CSR sayfalar; sunucuda oturum bilinmez
  const auth = useAuthStore()
  await auth.ready()
  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
