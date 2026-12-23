// nuxt.config.ts — render modu dağılımı: SSR 7 · SSG 6 · CSR 5
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],

  // atoms/molecules/organisms klasör öneki olmadan kullanılsın: <BaseButton>, <EventCard>
  components: [{ path: '~/components', pathPrefix: false }],

  css: ['~/assets/css/main.css'],

  typescript: { strict: true, typeCheck: false },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001/api',
      // Değerler .env içindeki NUXT_PUBLIC_FIREBASE_* değişkenlerinden okunur
      firebase: {
        apiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
        authDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
        projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
        storageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || ''
      }
    }
  },

  routeRules: {
    // SSR: SEO + sık değişen içerik
    '/': { ssr: true },
    '/category/**': { ssr: true },
    '/search': { ssr: true, prerender: false },
    '/search/**': { ssr: true, prerender: false },
    '/event/**': { ssr: true },
    '/venue/**': { ssr: true },
    '/campaigns/**': { ssr: true },

    // SSG: build sırasında statik HTML
    '/about': { prerender: true },
    '/faq': { prerender: true },
    '/contact': { prerender: true },
    '/privacy': { prerender: true },
    '/returns': { prerender: true },
    '/terms': { prerender: true },

    // CSR: kullanıcıya özel, giriş gerektiren
    '/cart': { ssr: false },
    '/checkout/**': { ssr: false },
    '/account/**': { ssr: false },
    '/favorites': { ssr: false },
    '/seat-selection/**': { ssr: false }
  },

  nitro: {
    prerender: { crawlLinks: false }
  }
})