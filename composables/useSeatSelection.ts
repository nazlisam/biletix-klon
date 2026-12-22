import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import type { ApiResponse, Seat, TicketCategory } from '~/types'

const MAX_SEATS = 6

export function useSeatSelection(
  eventId: MaybeRefOrGetter<string>,
  sessionId: MaybeRefOrGetter<string>,
  ticketCategories: MaybeRefOrGetter<TicketCategory[]>
) {
  const { public: { apiBase } } = useRuntimeConfig()
  const toast = useToast()
  const seats = ref<Seat[]>([])
  const venueName = ref('')
  const selectedIds = ref<string[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      const res = await $fetch<ApiResponse<{ venue: string; seats: Seat[] }>>(
        `${apiBase}/events/${toValue(eventId)}/seats`, { query: { sessionId: toValue(sessionId) } }
      )
      seats.value = res.data.seats
      venueName.value = res.data.venue
      selectedIds.value = []
    } catch {
      error.value = 'Koltuk haritası yüklenemedi'
    } finally {
      loading.value = false
    }
  }

  function toggle(seatId: string) {
    const seat = seats.value.find((s) => s.id === seatId)
    if (!seat || seat.status === 'taken') return
    if (selectedIds.value.includes(seatId)) {
      selectedIds.value = selectedIds.value.filter((i) => i !== seatId)
    } else if (selectedIds.value.length >= MAX_SEATS) {
      toast.error(`En fazla ${MAX_SEATS} koltuk seçebilirsiniz`)
    } else {
      selectedIds.value = [...selectedIds.value, seatId]
    }
  }

  const selectedSeats = computed(() => seats.value.filter((s) => selectedIds.value.includes(s.id)))
  const total = computed(() =>
    selectedSeats.value.reduce((sum, s) => sum + (toValue(ticketCategories).find((t) => t.id === s.ticketCategoryId)?.price ?? 0), 0)
  )
  const view = computed(() =>
    seats.value.map((s): Seat => ({ ...s, status: selectedIds.value.includes(s.id) ? 'selected' : s.status }))
  )

  return { seats: view, venueName, selectedSeats, selectedIds, total, loading, error, load, toggle, maxSeats: MAX_SEATS }
}
