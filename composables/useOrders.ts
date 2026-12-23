import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore'
import { ref } from 'vue'
import { generatePnr } from '~/utils/pnr'
import type { Order, PaymentForm } from '~/types'

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function useOrders() {
  const orders = ref<Order[]>([])
  const loading = ref(false)

  // Ödeme SİMÜLE edilir. Kart numarası "0000" ile bitiyorsa ret senaryosu.
  async function createOrder(payment: PaymentForm, addressId?: string): Promise<Order> {
    const auth = useAuthStore()
    const cart = useCartStore()
    if (!auth.user) throw new Error('Sipariş için giriş yapmalısınız')
    if (cart.isEmpty) throw new Error('Sepetiniz boş')
    if (cart.checkExpiry()) throw new Error('Bilet tutma süresi doldu')

    await wait(1200)
    if (payment.cardNumber.replace(/\s/g, '').endsWith('0000')) throw new Error('Kart reddedildi (simülasyon)')

    const { db } = useFirebase()
    const id = doc(collection(db, 'orders')).id
    const pnr = generatePnr(id)

    const order: Order = {
      id,
      pnr,
      userId: auth.user.uid,
      items: JSON.parse(JSON.stringify(cart.items)) as Order['items'],
      subtotal: cart.subtotal,
      serviceFee: cart.serviceFee,
      total: cart.total,
      status: 'paid',
      paymentMethod: 'card',
      createdAt: new Date().toISOString(),
      ...(addressId ? { addressId } : {}),
    }

    await setDoc(doc(db, 'orders', id), order)
    await cart.clear()
    return order
  }

  async function fetchMine() {
    const uid = useAuthStore().user?.uid
    if (!uid) return
    loading.value = true
    try {
      const { db } = useFirebase()
      const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', uid)))
      orders.value = snap.docs
        .map((d) => {
          const data = d.data() as Order
          return { ...data, id: d.id, pnr: data.pnr ?? generatePnr(d.id) }
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    } finally {
      loading.value = false
    }
  }

  async function fetchOne(id: string): Promise<Order | null> {
    const uid = useAuthStore().user?.uid
    const { db } = useFirebase()
    const snap = await getDoc(doc(db, 'orders', id))
    if (!snap.exists()) return null
    const order = snap.data() as Order
    if (order.userId !== uid) return null
    return { ...order, id: snap.id, pnr: order.pnr ?? generatePnr(snap.id) }
  }

  return { orders, loading, createOrder, fetchMine, fetchOne }
}