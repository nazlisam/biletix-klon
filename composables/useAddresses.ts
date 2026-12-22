import { addDoc, collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore'
import { ref } from 'vue'
import type { Address } from '~/types'

export type AddressInput = Omit<Address, 'id' | 'userId'>

export function useAddresses() {
  const addresses = ref<Address[]>([])
  const loading = ref(false)

  const requireUid = (): string => {
    const uid = useAuthStore().user?.uid
    if (!uid) throw new Error('Giriş yapmalısınız')
    return uid
  }

  async function fetchAll() {
    loading.value = true
    try {
      const { db } = useFirebase()
      const snap = await getDocs(query(collection(db, 'addresses'), where('userId', '==', requireUid())))
      addresses.value = snap.docs.map((d) => ({ ...(d.data() as Address), id: d.id }))
    } finally {
      loading.value = false
    }
  }

  async function add(input: AddressInput) {
    const { db } = useFirebase()
    const data = { ...input, userId: requireUid() }
    const ref_ = await addDoc(collection(db, 'addresses'), data)
    addresses.value = [...addresses.value, { ...data, id: ref_.id }]
  }

  async function update(id: string, input: AddressInput) {
    const { db } = useFirebase()
    const data = { ...input, userId: requireUid() }
    await setDoc(doc(db, 'addresses', id), data)
    addresses.value = addresses.value.map((a) => (a.id === id ? { ...data, id } : a))
  }

  async function remove(id: string) {
    const { db } = useFirebase()
    await deleteDoc(doc(db, 'addresses', id))
    addresses.value = addresses.value.filter((a) => a.id !== id)
  }

  return { addresses, loading, fetchAll, add, update, remove }
}
