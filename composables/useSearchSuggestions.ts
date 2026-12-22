import { ref, watch } from 'vue'
import type { ApiResponse, SearchSuggestion } from '~/types'

export function useSearchSuggestions() {
  const { public: { apiBase } } = useRuntimeConfig()
  const query = ref('')
  const debounced = useDebounce(query, 300)
  const suggestions = ref<SearchSuggestion[]>([])
  const loading = ref(false)

  watch(debounced, async (q) => {
    if (q.trim().length < 2) { suggestions.value = []; return }
    loading.value = true
    try {
      const res = await $fetch<ApiResponse<SearchSuggestion[]>>(`${apiBase}/search/suggestions`, { query: { q } })
      suggestions.value = res.data
    } catch {
      suggestions.value = []
    } finally {
      loading.value = false
    }
  })

  return { query, suggestions, loading }
}
