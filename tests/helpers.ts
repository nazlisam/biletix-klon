import { createPinia, setActivePinia } from 'pinia'
import { reactive } from 'vue'
import { vi } from 'vitest'
import type { Pinia } from 'pinia'

// Nuxt dışında test: yönlendirici ve ağ çağrıları taklit edilir
export const testRoute = reactive({ query: {} as Record<string, unknown>, fullPath: '/', params: {} as Record<string, string>, meta: {} as Record<string, unknown> })
export const router = {
  replace: vi.fn(async ({ query }: { query: Record<string, string> }) => { testRoute.query = query }),
  push: vi.fn(async () => {})
}
export const navigateTo = vi.fn(async () => {})
export const fetchMock = vi.fn()

export const NuxtLink = { props: ['to'], template: '<a :href="typeof to === \'string\' ? to : to?.path"><slot /></a>' }

export function freshPinia(): Pinia {
  const pinia = createPinia()
  setActivePinia(pinia)
  testRoute.query = {}
  router.replace.mockClear(); router.push.mockClear(); navigateTo.mockClear(); fetchMock.mockReset()
  return pinia
}

export const sampleUser = { uid: 'u1', email: 'a@b.co', displayName: 'Elif Yalın', createdAt: '2027-01-01T00:00:00.000Z' }
