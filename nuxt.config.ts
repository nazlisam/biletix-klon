// nuxt.config.ts — render modu dağılımı: SSR 6 · SSG 6 · CSR 5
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
      apiBase: 'http://localhost:3001/api',
      // Değerler .env içindeki NUXT_PUBLIC_FIREBASE_* değişkenlerinden okunur
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: ''
      }
    }
  },

  routeRules: {
    // SSR: SEO + sık değişen içerik
    '/': { ssr: true },
    '/category/**': { ssr: true },
    '/search': { ssr: true },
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
  }
})
