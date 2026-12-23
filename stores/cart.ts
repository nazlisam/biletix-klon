import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useAuthStore } from '~/stores/auth'
import type { Cart, CartItem } from '~/types'

const LOCAL_KEY = 'biletix-cart'
const HOLD_MINUTES = 15
const MAX_PER_ITEM = 10
const SERVICE_FEE_RATE = 0.1 // simüle edilmiş hizmet bedeli

export type NewCartItem = Omit<CartItem, 'id'>

function itemId(i: NewCartItem): string {
  const base = `${i.eventId}|${i.sessionId}|${i.ticketCategoryId}`
  return i.seatIds?.length ? `${base}|${[...i.seatIds].sort().join(',')}` : base
}

// Firestore undefined alanları kabul etmez
const clean = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const expiresAt = ref<string | null>(null)

  const totalQuantity = computed(() => items.value.reduce((n, i) => n + i.quantity, 0))
  const subtotal = computed(() => items.value.reduce((n, i) => n + i.unitPrice * i.quantity, 0))
  const serviceFee = computed(() => Math.round(subtotal.value * SERVICE_FEE_RATE * 100) / 100)
  const total = computed(() => subtotal.value + serviceFee.value)
  const isEmpty = computed(() => items.value.length === 0)

  function touchExpiry() {
    if (items.value.length === 0) expiresAt.value = null
    else if (!expiresAt.value) expiresAt.value = new Date(Date.now() + HOLD_MINUTES * 60_000).toISOString()
  }

  function addItem(input: NewCartItem) {
    const id = itemId(input)
    const existing = items.value.find((i) => i.id === id)
    if (existing && !input.seatIds?.length) {
      existing.quantity = Math.min(MAX_PER_ITEM, existing.quantity + input.quantity)
    } else if (existing) {
      existing.quantity = input.quantity
    } else {
      items.value.push({ ...input, id, quantity: Math.min(MAX_PER_ITEM, input.quantity) })
    }
    touchExpiry()
    void persist()
  }

  function updateQuantity(id: string, quantity: number) {
    const item = items.value.find((i) => i.id === id)
    if (!item) return
    if (item.seatIds?.length && quantity > 0) return // koltuklu bilette adet, seçilen koltuk sayısıdır
    if (quantity <= 0) return removeItem(id)
    item.quantity = Math.min(MAX_PER_ITEM, quantity)
    void persist()
  }

  function removeItem(id: string) {
    items.value = items.value.filter((i) => i.id !== id)
    touchExpiry()
    void persist()
  }

  async function clear() {
    reset()
    await persist()
  }

  // Yalnızca yerel durumu sıfırlar (çıkış yapınca kullanılır)
  function reset() {
    items.value = []
    expiresAt.value = null
    if (import.meta.client) localStorage.removeItem(LOCAL_KEY)
  }

  function isExpired(): boolean {
    return expiresAt.value !== null && new Date(expiresAt.value).getTime() <= Date.now()
  }

  function checkExpiry(): boolean {
    if (isExpired()) {
      reset()
      return true
    }
    return false
  }

  function loadLocal() {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(LOCAL_KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as Partial<{ items: CartItem[]; expiresAt: string | null }>
      items.value = Array.isArray(saved.items) ? saved.items : []
      expiresAt.value = saved.expiresAt ?? null
      checkExpiry()
    } catch {
      localStorage.removeItem(LOCAL_KEY)
    }
  }

  async function persist() {
    if (!import.meta.client) return
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ items: items.value, expiresAt: expiresAt.value }))
    const uid = useAuthStore().user?.uid
    if (!uid) return
    try {
      const { db } = useFirebase()
      const cart: Cart = {
        userId: uid,
        items: items.value,
        expiresAt: expiresAt.value,
        updatedAt: new Date().toISOString(),
      }
      await setDoc(doc(db, 'carts', uid), clean(cart))
    } catch (e) {
      console.error('Sepet kaydedilemedi', e)
    }
  }

  // Girişte: yerel sepet + Firestore sepeti birleştirilir
  async function syncWithUser(uid: string) {
    try {
      const { db } = useFirebase()
      const snap = await getDoc(doc(db, 'carts', uid))
      if (snap.exists()) {
        const remote = snap.data() as Partial<Cart>
        const remoteItems = Array.isArray(remote.items) ? remote.items : []
        for (const r of remoteItems) {
          const local = items.value.find((i) => i.id === r.id)
          if (local) local.quantity = Math.min(MAX_PER_ITEM, Math.max(local.quantity, r.quantity))
          else items.value.push(r)
        }
        expiresAt.value = expiresAt.value ?? remote.expiresAt ?? null
      }
      touchExpiry()
      if (checkExpiry()) return
      await persist()
    } catch (e) {
      console.error('Sepet senkronlanamadı', e)
    }
  }

  return {
    items,
    expiresAt,
    totalQuantity,
    subtotal,
    serviceFee,
    total,
    isEmpty,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    reset,
    isExpired,
    checkExpiry,
    loadLocal,
    syncWithUser,
  }
})