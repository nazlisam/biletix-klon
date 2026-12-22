import { vi } from 'vitest'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useCatalogStore } from '~/stores/catalog'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { useDebounce } from '~/composables/useDebounce'
import { useToast } from '~/composables/useToast'
import { fetchMock, navigateTo, router, testRoute } from './helpers'

// Nuxt otomatik import'larını test ortamında global olarak sağla
vi.stubGlobal('useAuthStore', useAuthStore)
vi.stubGlobal('useCartStore', useCartStore)
vi.stubGlobal('useCatalogStore', useCatalogStore)
vi.stubGlobal('useFavoritesStore', useFavoritesStore)
vi.stubGlobal('useUiStore', useUiStore)
vi.stubGlobal('useDebounce', useDebounce)
vi.stubGlobal('useToast', useToast)
vi.stubGlobal('useFirebase', () => ({ auth: {}, db: {} }))
vi.stubGlobal('useRuntimeConfig', () => ({ public: { apiBase: 'http://api.test/api' } }))
vi.stubGlobal('useRoute', () => testRoute)
vi.stubGlobal('useRouter', () => router)
vi.stubGlobal('navigateTo', navigateTo)
vi.stubGlobal('$fetch', fetchMock)
vi.stubGlobal('useAsyncData', vi.fn(async () => ({ data: { value: true } })))
