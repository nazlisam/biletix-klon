import { ref } from 'vue'
import type { ApiResponse, Event } from '~/types'

// Hızlı önizleme için tek etkinliği istemci tarafında yükler (modal açılınca).
export function useEventPreview() {
  const event = ref<Event | null>(null)
  const loading = ref(false)
  const failed = ref(false)

  async function load(eventId: string) {
    if (!eventId) return
    const { public: { apiBase } } = useRuntimeConfig()
    loading.value = true
    failed.value = false
    event.value = null
    try {
      event.value = (await $fetch<ApiResponse<Event>>(`${apiBase}/events/${eventId}`)).data
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }

  return { event, loading, failed, load }
}
