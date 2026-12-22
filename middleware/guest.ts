// Giriş/kayıt sayfaları: zaten giriş yapmışsa hesap sayfasına yönlendirir.
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.ready()
  if (auth.isLoggedIn) return navigateTo('/account')
})
