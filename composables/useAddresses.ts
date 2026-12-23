import { addDoc, collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore'
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { Address } from '~/types'

export type AddressInput = Omit<Address, 'id' | 'userId'>

const sharedAddresses = ref<Address[]>([])
const sharedLoading = ref(false)

const clean = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export function useAddresses() {
  const requireUid = (): string => {
    const uid = useAuthStore().user?.uid
    if (!uid) throw new Error('Giriş yapmalısınız')
    return uid
  }

  async function fetchAll() {
    sharedLoading.value = true
    try {
      const { db } = useFirebase()
      const snap = await getDocs(query(collection(db, 'addresses'), where('userId', '==', requireUid())))
      sharedAddresses.value = snap.docs.map((d) => ({ ...(d.data() as Address), id: d.id }))
    } finally {
      sharedLoading.value = false
    }
  }

  async function add(input: AddressInput): Promise<Address> {
    const uid = requireUid()
    const payload = clean({ ...input, userId: uid })
    const { db } = useFirebase()
    const ref_ = await addDoc(collection(db, 'addresses'), payload)
    const created: Address = { ...payload, id: ref_.id }
    sharedAddresses.value = [...sharedAddresses.value, created]
    return created
  }

  async function update(id: string, input: AddressInput): Promise<Address> {
    const uid = requireUid()
    const payload = clean({ ...input, userId: uid })
    const { db } = useFirebase()
    await setDoc(doc(db, 'addresses', id), payload)
    const updated: Address = { ...payload, id }
    sharedAddresses.value = sharedAddresses.value.map((a) => (a.id === id ? updated : a))
    return updated
  }

  async function remove(id: string) {
    requireUid()
    const { db } = useFirebase()
    await deleteDoc(doc(db, 'addresses', id))
    sharedAddresses.value = sharedAddresses.value.filter((a) => a.id !== id)
  }

  return {
    addresses: sharedAddresses,
    loading: sharedLoading,
    fetchAll,
    add,
    update,
    remove,
  }
}