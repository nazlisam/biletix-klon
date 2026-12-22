import { addDoc, collection, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore'
import { ref } from 'vue'
import type { Review } from '~/types'

export function useReviews() {
  const reviews = ref<Review[]>([])
  const loading = ref(false)

  const byDateDesc = (a: Review, b: Review) => b.createdAt.localeCompare(a.createdAt)

  async function fetchForEvent(eventId: string) {
    loading.value = true
    try {
      const { db } = useFirebase()
      const snap = await getDocs(query(collection(db, 'reviews'), where('eventId', '==', eventId)))
      reviews.value = snap.docs.map((d) => ({ ...(d.data() as Review), id: d.id })).sort(byDateDesc)
    } finally {
      loading.value = false
    }
  }

  async function fetchMine() {
    const uid = useAuthStore().user?.uid
    if (!uid) return
    loading.value = true
    try {
      const { db } = useFirebase()
      const snap = await getDocs(query(collection(db, 'reviews'), where('userId', '==', uid)))
      reviews.value = snap.docs.map((d) => ({ ...(d.data() as Review), id: d.id })).sort(byDateDesc)
    } finally {
      loading.value = false
    }
  }

  async function add(eventId: string, rating: Review['rating'], comment: string) {
    const user = useAuthStore().user
    if (!user) throw new Error('Yorum yapmak için giriş yapmalısınız')
    const { db } = useFirebase()
    const data: Omit<Review, 'id'> = {
      userId: user.uid, userName: user.displayName, eventId, rating, comment, createdAt: new Date().toISOString()
    }
    const ref_ = await addDoc(collection(db, 'reviews'), data)
    reviews.value = [{ ...data, id: ref_.id }, ...reviews.value]
  }

  async function remove(id: string) {
    const { db } = useFirebase()
    await deleteDoc(doc(db, 'reviews', id))
    reviews.value = reviews.value.filter((r) => r.id !== id)
  }

  return { reviews, loading, fetchForEvent, fetchMine, add, remove }
}
