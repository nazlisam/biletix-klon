import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'

// Favori ekle/çıkar: giriş yoksa giriş modalını açar, sonucu toast ile bildirir.
export function useFavoriteToggle() {
  const favorites = useFavoritesStore()
  const ui = useUiStore()

  async function toggleFavorite(eventId: string) {
    try {
      const result = await favorites.toggle(eventId)
      if (result === 'login-required') {
        ui.pushToast('info', 'Takip etmek için giriş yapın')
        ui.openModal('login')
      } else {
        ui.pushToast('success', result === 'added' ? 'Takip ettiklerinize eklendi' : 'Takip bırakıldı')
      }
    } catch {
      ui.pushToast('error', 'İşlem tamamlanamadı, tekrar deneyin')
    }
  }

  return { toggleFavorite, isFavorite: favorites.has }
}
