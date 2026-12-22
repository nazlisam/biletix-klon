import { defineStore } from 'pinia'
import { ref } from 'vue'
import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore'
import type { FavoriteItem } from '~/types'

export type ToggleResult = 'added' | 'removed' | 'login-required'

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<string[]>([])

  const has = (eventId: string) => ids.value.includes(eventId)

  async function load(uid: string) {
    try {
      const { db } = useFirebase()
      const snap = await getDocs(query(collection(db, 'favorites'), where('userId', '==', uid)))
      ids.value = snap.docs.map((d) => (d.data() as FavoriteItem).eventId)
    } catch (e) {
      console.error('Favoriler yüklenemedi', e)
    }
  }

  function reset() {
    ids.value = []
  }

  async function toggle(eventId: string): Promise<ToggleResult> {
    const uid = useAuthStore().user?.uid
    if (!uid) return 'login-required'
    const { db } = useFirebase()
    const ref_ = doc(db, 'favorites', `${uid}_${eventId}`)
    const wasFavorite = has(eventId)
    // iyimser güncelleme, hata olursa geri al
    ids.value = wasFavorite ? ids.value.filter((i) => i !== eventId) : [...ids.value, eventId]
    try {
      if (wasFavorite) await deleteDoc(ref_)
      else await setDoc(ref_, { userId: uid, eventId, addedAt: new Date().toISOString() } satisfies FavoriteItem)
      return wasFavorite ? 'removed' : 'added'
    } catch (e) {
      ids.value = wasFavorite ? [...ids.value, eventId] : ids.value.filter((i) => i !== eventId)
      throw e
    }
  }

  return { ids, has, load, reset, toggle }
})
