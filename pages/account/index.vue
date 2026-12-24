<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import AddressModal, { type AddressPayload } from '~/components/organisms/AddressModal.vue'
import { useAuthStore } from '~/stores/auth'
import { generatePnr } from '~/utils/pnr'

definePageMeta({ layout: 'account', middleware: ['auth'] })

type TabKey = 'profile' | 'password' | 'addresses' | 'orders' | 'notifications'

interface AddressItem {
  id: number
  title: string
  country: string
  city: string
  district: string
  address: string
}

interface UserProfileDoc {
  displayName?: string
  email?: string
  birthDate?: string
  gender?: string
  phone?: string
}

const validTabs: TabKey[] = ['profile', 'password', 'addresses', 'orders', 'notifications']

function parseTab(val: unknown): TabKey {
  return typeof val === 'string' && validTabs.includes(val as TabKey)
    ? (val as TabKey)
    : 'profile'
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { orders, loading: ordersLoading, fetchMine } = useOrders()
const activeTab = ref<TabKey>(parseTab(route.query.tab))
const savedMessage = ref('')
const errorMessage = ref('')
const savingProfile = ref(false)

watch(
  () => route.query.tab,
  (val) => {
    activeTab.value = parseTab(val)
    savedMessage.value = ''
    errorMessage.value = ''
  },
)

watch(
  activeTab,
  async (tab) => {
    if (tab === 'orders' && !orders.value.length) {
      try {
        await fetchMine()
      } catch (e) {
        errorMessage.value = e instanceof Error ? e.message : 'Biletleriniz yüklenemedi.'
      }
    }
  },
  { immediate: true },
)

// 1. Kişisel Bilgilerim (yeni üyede boş başlar; Firestore'da varsa yüklenir)
const parts = (auth.user?.displayName ?? '').trim().split(/\s+/)
const profileForm = reactive({
  firstName: parts[0] ?? '',
  lastName: parts.slice(1).join(' ') ?? '',
  birthDate: '',
  gender: '',
  phone: '',
  email: auth.user?.email ?? '',
})

watch(
  () => auth.user,
  async (u) => {
    if (!u) {
      profileForm.firstName = ''
      profileForm.lastName = ''
      profileForm.birthDate = ''
      profileForm.gender = ''
      profileForm.phone = ''
      profileForm.email = ''
      return
    }

    const split = (u.displayName ?? '').trim().split(/\s+/)
    profileForm.firstName = split[0] ?? ''
    profileForm.lastName = split.slice(1).join(' ') ?? ''
    profileForm.email = u.email ?? ''
    profileForm.phone = u.phone ?? ''
    profileForm.birthDate = ''
    profileForm.gender = ''

    try {
      const { db } = useFirebase()
      const snap = await getDoc(doc(db, 'users', u.uid))
      if (!snap.exists()) return

      const data = snap.data() as UserProfileDoc
      if (data.displayName) {
        const dSplit = data.displayName.trim().split(/\s+/)
        profileForm.firstName = dSplit[0] ?? ''
        profileForm.lastName = dSplit.slice(1).join(' ') ?? ''
      }
      profileForm.birthDate = data.birthDate ?? ''
      profileForm.gender = data.gender ?? ''
      profileForm.phone = data.phone ?? profileForm.phone
      profileForm.email = data.email ?? profileForm.email
    } catch {
      // Profil dokümanı yoksa mevcut oturum alanları korunur
    }
  },
  { immediate: true },
)

async function saveProfile() {
  errorMessage.value = ''
  savedMessage.value = ''

  if (!auth.user) return

  const fullName = `${profileForm.firstName} ${profileForm.lastName}`.trim()
  const normalizedPhone = profileForm.phone.trim()
  const normalizedBirthDate = profileForm.birthDate.trim()
  const normalizedGender = profileForm.gender.trim()

  savingProfile.value = true
  try {
    const { db } = useFirebase()
    await setDoc(
      doc(db, 'users', auth.user.uid),
      {
        uid: auth.user.uid,
        displayName: fullName,
        email: profileForm.email.trim(),
        birthDate: normalizedBirthDate || null,
        gender: normalizedGender || null,
        phone: normalizedPhone || null,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    )

    auth.user.displayName = fullName
    auth.user.email = profileForm.email.trim()
    auth.user.phone = normalizedPhone || undefined
    savedMessage.value = 'Değişiklikler kaydedildi.'
  } catch (e) {
    errorMessage.value = e instanceof Error ? e.message : 'Profil bilgileri kaydedilemedi.'
  } finally {
    savingProfile.value = false
  }
}

// 2. Şifre Değişikliği
const passwordForm = reactive({
  current: '',
  next: '',
  confirm: '',
})
const showPass = reactive({
  current: false,
  next: false,
  confirm: false,
})

const passRules = computed(() => ({
  minLen: passwordForm.next.length >= 8,
  hasLetter: new RegExp('[a-zA-ZçğıöşüÇĞİÖŞÜ]').test(passwordForm.next),
  hasNumOrSpecial: new RegExp('[\\d\\W_]').test(passwordForm.next),
}))

function updatePassword() {
  savedMessage.value = ''
  errorMessage.value = ''
  if (!passRules.value.minLen || !passRules.value.hasLetter || !passRules.value.hasNumOrSpecial) {
    errorMessage.value = 'Lütfen şifre kurallarının tamamını sağlayın.'
    return
  }
  if (passwordForm.next !== passwordForm.confirm) {
    errorMessage.value = 'Yeni şifreler eşleşmiyor.'
    return
  }
  passwordForm.current = ''
  passwordForm.next = ''
  passwordForm.confirm = ''
  savedMessage.value = 'Şifreniz güncellendi.'
}

// 3. Adreslerim
const shippingAddresses = ref<AddressItem[]>([])
const billingAddresses = ref<AddressItem[]>([])

const addressModal = reactive({
  open: false,
  type: 'shipping' as 'shipping' | 'billing',
  title: 'Yeni Adres Ekle',
})

function openAddressModal(type: 'shipping' | 'billing') {
  savedMessage.value = ''
  errorMessage.value = ''
  addressModal.type = type
  addressModal.title = type === 'shipping' ? 'Yeni Adres Ekle' : 'Yeni Fatura Adresi Ekle'
  addressModal.open = true
}

function handleSaveAddress(payload: AddressPayload) {
  const item: AddressItem = {
    id: Date.now(),
    title: payload.title,
    country: payload.country,
    city: payload.city,
    district: payload.district,
    address: payload.address,
  }

  if (payload.type === 'shipping') {
    shippingAddresses.value.push(item)
    if (payload.copyToBilling) {
      billingAddresses.value.push({ ...item, id: Date.now() + 1 })
    }
  } else {
    billingAddresses.value.push(item)
  }

  savedMessage.value = 'Adres kaydedildi.'
}

function removeAddress(type: 'shipping' | 'billing', id: number) {
  if (type === 'shipping') {
    shippingAddresses.value = shippingAddresses.value.filter((item) => item.id !== id)
  } else {
    billingAddresses.value = billingAddresses.value.filter((item) => item.id !== id)
  }
}

// 4. Bildirim Tercihleri
const notifications = reactive({
  email: false,
  sms: false,
})

function saveNotifications() {
  errorMessage.value = ''
  savedMessage.value = 'Bildirim tercihleriniz kaydedildi.'
}

function selectTab(tab: TabKey) {
  activeTab.value = tab
  savedMessage.value = ''
  errorMessage.value = ''
  router.replace({ path: '/account', query: { tab } })
}
</script>

<template>
  <section class="settings">
    <h1 class="settings__title">Hesap Ayarları</h1>

    <div class="tabs" role="tablist">
      <button type="button" class="tab" :class="{ 'tab--active': activeTab === 'profile' }" @click="selectTab('profile')">Kişisel Bilgilerim</button>
      <button type="button" class="tab" :class="{ 'tab--active': activeTab === 'password' }" @click="selectTab('password')">Şifre Değişikliği</button>
      <button type="button" class="tab" :class="{ 'tab--active': activeTab === 'addresses' }" @click="selectTab('addresses')">Adreslerim</button>
      <button type="button" class="tab" :class="{ 'tab--active': activeTab === 'orders' }" @click="selectTab('orders')">Biletlerim</button>
      <button type="button" class="tab" :class="{ 'tab--active': activeTab === 'notifications' }" @click="selectTab('notifications')">Bildirim Tercihleri</button>
    </div>

    <!-- 1. KİŞİSEL BİLGİLERİM -->
    <form v-if="activeTab === 'profile'" class="form" @submit.prevent="saveProfile">
      <div class="grid-2">
        <label class="field">
          <span class="field__label">Ad*</span>
          <input v-model="profileForm.firstName" type="text" required>
        </label>
        <label class="field">
          <span class="field__label">Soyad*</span>
          <input v-model="profileForm.lastName" type="text" required>
        </label>
      </div>

      <div class="grid-2">
        <label class="field">
          <span class="field__label">Doğum Tarihi</span>
          <input v-model="profileForm.birthDate" type="date">
        </label>
        <label class="field">
          <span class="field__label field__label--accent">CİNSİYET</span>
          <select v-model="profileForm.gender">
            <option value="">Seçiniz (opsiyonel)</option>
            <option value="Kadın">Kadın</option>
            <option value="Erkek">Erkek</option>
            <option value="Belirtmek istemiyorum">Belirtmek istemiyorum</option>
          </select>
        </label>
      </div>

      <h2 class="section-title">İletişim Bilgileri</h2>
      <p class="section-note">Telefon numaranızı değiştirmek istediğinizde yeni numaranızı doğrulamanız gerekmektedir.</p>

      <div class="grid-2">
        <div class="phone-box">
          <svg class="flag-tr" viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
            <rect width="24" height="16" rx="2" fill="#E30A17" />
            <circle cx="9.2" cy="8" r="3.8" fill="#fff" />
            <circle cx="10.3" cy="8" r="3.05" fill="#E30A17" />
            <polygon points="13.4,8 15.6,8.7 14.3,6.8 14.3,9.2 15.6,7.3" fill="#fff" />
          </svg>
          <span class="code">+90</span>
          <label class="phone-field">
            <span class="field__label field__label--accent">TELEFON NUMARASI</span>
            <input v-model="profileForm.phone" type="tel" placeholder="(5xx) xxx xx xx">
          </label>
        </div>

        <label class="field">
          <span class="field__label">E-posta*</span>
          <input v-model="profileForm.email" type="email" required>
        </label>
      </div>

      <p v-if="errorMessage" class="error-msg" role="alert">{{ errorMessage }}</p>
      <p v-if="savedMessage" class="saved-msg" role="status">{{ savedMessage }}</p>
      <button type="submit" class="primary-btn" :disabled="savingProfile">
        {{ savingProfile ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet' }}
      </button>
    </form>

    <!-- 2. ŞİFRE DEĞİŞİKLİĞİ -->
    <form v-else-if="activeTab === 'password'" class="form" @submit.prevent="updatePassword">
      <div class="grid-2">
        <div class="pass-field">
          <input
            v-model="passwordForm.current"
            :type="showPass.current ? 'text' : 'password'"
            placeholder="Mevcut Şifre"
            required
          >
          <button type="button" class="eye-btn" aria-label="Şifreyi göster/gizle" @click="showPass.current = !showPass.current">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
              <line v-if="!showPass.current" x1="3" y1="3" x2="21" y2="21" />
            </svg>
          </button>
        </div>
      </div>

      <div class="grid-2">
        <div class="pass-field">
          <input
            v-model="passwordForm.next"
            :type="showPass.next ? 'text' : 'password'"
            placeholder="Yeni Şifre"
            required
          >
          <button type="button" class="eye-btn" aria-label="Şifreyi göster/gizle" @click="showPass.next = !showPass.next">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
              <line v-if="!showPass.next" x1="3" y1="3" x2="21" y2="21" />
            </svg>
          </button>
        </div>

        <div class="pass-field">
          <input
            v-model="passwordForm.confirm"
            :type="showPass.confirm ? 'text' : 'password'"
            placeholder="Yeni Şifre(Tekrar)"
            required
          >
          <button type="button" class="eye-btn" aria-label="Şifreyi göster/gizle" @click="showPass.confirm = !showPass.confirm">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
              <line v-if="!showPass.confirm" x1="3" y1="3" x2="21" y2="21" />
            </svg>
          </button>
        </div>
      </div>

      <ul class="pass-rules">
        <li :class="{ 'pass-rule--ok': passRules.minLen }">
          <span class="rule-icon">{{ passRules.minLen ? '✓' : '×' }}</span>
          Şifreniz en az 8 karakterden oluşmalıdır.
        </li>
        <li :class="{ 'pass-rule--ok': passRules.hasLetter }">
          <span class="rule-icon">{{ passRules.hasLetter ? '✓' : '×' }}</span>
          Şifreniz en az bir harf içermeli.
        </li>
        <li :class="{ 'pass-rule--ok': passRules.hasNumOrSpecial }">
          <span class="rule-icon">{{ passRules.hasNumOrSpecial ? '✓' : '×' }}</span>
          Şifreniz en az bir rakam veya özel karakter içermeli.
        </li>
      </ul>

      <p v-if="errorMessage" class="error-msg" role="alert">{{ errorMessage }}</p>
      <p v-if="savedMessage" class="saved-msg" role="status">{{ savedMessage }}</p>
      <button type="submit" class="primary-btn">Güncelle</button>
    </form>

    <!-- 3. ADRESLERİM -->
    <div v-else-if="activeTab === 'addresses'" class="form">
      <div class="grid-2 addresses-grid">
        <div class="addr-col">
          <h2 class="addr-title">Teslimat Adresleri</h2>
          <button type="button" class="add-addr-btn" @click="openAddressModal('shipping')">
            <span class="plus">+</span> Yeni Adres Ekle
          </button>
          <div v-for="a in shippingAddresses" :key="a.id" class="addr-card">
            <div class="addr-card__top">
              <strong>{{ a.title }}</strong>
              <button type="button" class="addr-remove" @click="removeAddress('shipping', a.id)">Sil</button>
            </div>
            <p class="addr-card__loc">{{ a.district }} / {{ a.city }}, {{ a.country }}</p>
            <p>{{ a.address }}</p>
          </div>
        </div>

        <div class="addr-col">
          <h2 class="addr-title">Fatura Adresleri</h2>
          <button type="button" class="add-addr-btn" @click="openAddressModal('billing')">
            <span class="plus">+</span> Yeni Fatura Adresi Ekle
          </button>
          <div v-for="a in billingAddresses" :key="a.id" class="addr-card">
            <div class="addr-card__top">
              <strong>{{ a.title }}</strong>
              <button type="button" class="addr-remove" @click="removeAddress('billing', a.id)">Sil</button>
            </div>
            <p class="addr-card__loc">{{ a.district }} / {{ a.city }}, {{ a.country }}</p>
            <p>{{ a.address }}</p>
          </div>
        </div>
      </div>

      <p v-if="savedMessage" class="saved-msg" role="status">{{ savedMessage }}</p>
    </div>

    <!-- 4. BİLETLERİM -->
    <div v-else-if="activeTab === 'orders'" class="form">
      <p v-if="ordersLoading" class="section-note">Biletleriniz yükleniyor...</p>
      <p v-else-if="errorMessage" class="error-msg" role="alert">{{ errorMessage }}</p>

      <div v-else-if="!orders.length" class="empty-orders">
        <p class="section-note">Henüz kayıtlı biletiniz bulunmuyor.</p>
      </div>

      <div v-else class="orders-list">
        <article v-for="order in orders" :key="order.id" class="order-card">
          <div class="order-card__top">
            <div>
              <span class="order-pnr">{{ order.pnr ?? generatePnr(order.id) }}</span>
              <p class="order-date">{{ new Date(order.createdAt).toLocaleString('tr-TR') }}</p>
            </div>
            <strong class="order-total">{{ order.total.toLocaleString('tr-TR') }} TL</strong>
          </div>

          <p class="order-meta">
            {{ order.items.length }} kalem bilet · Durum: {{ order.status === 'paid' ? 'Ödendi' : order.status }}
          </p>

          <NuxtLink :to="`/account/orders/${encodeURIComponent(order.id)}`" class="order-link">
            Sipariş detayı →
          </NuxtLink>
        </article>
      </div>
    </div>

    <!-- 5. BİLDİRİM TERCİHLERİ -->
    <form v-else class="form" @submit.prevent="saveNotifications">
      <h2 class="section-title">En yeni etkinliklerden ve kampanyalardan haberdar ol!</h2>

      <label class="notif-row">
        <input v-model="notifications.email" type="checkbox">
        <span>En yeni etkinlik duyurularını ve özel kampanya bilgilerini eposta ile almak için burayı işaretle!</span>
      </label>

      <label class="notif-row">
        <input v-model="notifications.sms" type="checkbox">
        <span>En yeni etkinlik duyurularını ve özel kampanya bilgilerini daha hızlı almak istiyorsan, SMS ile bilgilendirilmeyi seç!</span>
      </label>

      <p v-if="savedMessage" class="saved-msg" role="status">{{ savedMessage }}</p>
      <button type="submit" class="primary-btn primary-btn--full">Değişiklikleri Kaydet</button>
    </form>

    <AddressModal
      :open="addressModal.open"
      :type="addressModal.type"
      :modal-title="addressModal.title"
      @close="addressModal.open = false"
      @save="handleSaveAddress"
    />
  </section>
</template>

<style scoped>
.flag-tr { flex: none; display: block; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08); border-radius: 2px; }
.settings { background: #fff; padding: 24px 28px; border-radius: 12px; }
.settings__title { margin: 0 0 20px; font-size: 1.5rem; font-weight: 600; color: #222; }
.tabs { display: flex; gap: 24px; border-bottom: 1px solid #e6e9ef; margin-bottom: 28px; flex-wrap: wrap; }
.tab { background: none; border: 0; border-bottom: 2px solid transparent; padding: 10px 2px; font: inherit; font-weight: 600; color: #333; cursor: pointer; }
.tab--active { color: #0056d6; border-bottom-color: #0056d6; }
.form { display: flex; flex-direction: column; gap: 20px; }
.grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.field, .phone-field { display: flex; flex-direction: column; gap: 4px; border: 1px solid #d4dae3; border-radius: 10px; padding: 8px 14px; background: #fff; }
.field__label { font-size: 0.78rem; color: #6b7280; }
.field__label--accent { color: #0056d6; font-weight: 600; }
.field input, .field select, .phone-field input { border: 0; outline: none; font: inherit; color: #222; background: transparent; padding: 2px 0; }
.phone-box { display: flex; align-items: center; gap: 10px; border: 1px solid #d4dae3; border-radius: 10px; padding: 0 12px; background: #fff; }
.phone-field { border: 0; padding: 8px 4px; flex: 1; }
.code { color: #222; font-weight: 500; }
.section-title { margin: 4px 0 0; font-size: 1.25rem; font-weight: 500; color: #222; }
.section-note { margin: 0; font-size: 0.9rem; color: #4b5563; }
.pass-field { display: flex; align-items: center; gap: 8px; border: 1px solid #d4dae3; border-radius: 10px; padding: 14px 16px; background: #fff; }
.pass-field input { flex: 1; border: 0; outline: none; font: inherit; color: #222; }
.eye-btn { background: none; border: 0; color: #6b7280; cursor: pointer; display: inline-flex; padding: 0; }
.pass-rules { margin: 4px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px; color: #333; font-size: 0.95rem; }
.pass-rules li { display: flex; align-items: center; gap: 10px; }
.rule-icon { width: 20px; height: 20px; border-radius: 999px; background: #9ca3af; color: #fff; display: inline-grid; place-items: center; font-size: 0.85rem; font-weight: 700; flex: none; }
.pass-rule--ok .rule-icon { background: #16a34a; }
.addresses-grid { align-items: start; }
.addr-col { display: flex; flex-direction: column; gap: 14px; }
.addr-title { margin: 0; font-size: 1.2rem; font-weight: 500; color: #222; }
.add-addr-btn { width: 100%; border: 1px solid #d4dae3; background: #fff; color: #0056d6; border-radius: 8px; padding: 12px 16px; font: inherit; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
.add-addr-btn:hover { background: #f5f8ff; }
.plus { font-size: 1.2rem; line-height: 1; }
.addr-card { border: 1px solid #e6e9ef; border-radius: 8px; padding: 12px 14px; font-size: 0.92rem; }
.addr-card__top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.addr-card__loc { margin: 4px 0 0; color: #0056d6; font-size: 0.85rem; font-weight: 500; }
.addr-card p:last-child { margin: 4px 0 0; color: #4b5563; }
.addr-remove { background: none; border: 0; color: #dc2626; font: inherit; font-size: 0.85rem; font-weight: 600; cursor: pointer; padding: 0; }
.orders-list { display: flex; flex-direction: column; gap: 14px; }
.order-card { border: 1px solid #e6e9ef; border-radius: 10px; padding: 16px 18px; display: flex; flex-direction: column; gap: 8px; }
.order-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.order-pnr { display: inline-block; padding: 3px 9px; border-radius: 6px; background: #eff6ff; color: #0056d6; font-weight: 700; letter-spacing: 0.06em; }
.order-date { margin: 6px 0 0; font-size: 0.88rem; color: #6b7280; }
.order-total { font-size: 1.05rem; color: #111827; }
.order-meta { margin: 0; font-size: 0.92rem; color: #374151; }
.order-link { align-self: flex-start; color: #0056d6; font-weight: 600; text-decoration: none; }
.order-link:hover { text-decoration: underline; }
.empty-orders { border: 1px dashed #d4dae3; border-radius: 10px; padding: 24px; text-align: center; }
.notif-row { display: flex; align-items: center; gap: 12px; font-size: 0.95rem; color: #222; cursor: pointer; }
.notif-row input[type='checkbox'] { width: 18px; height: 18px; accent-color: #0066e6; flex: none; }
.primary-btn { align-self: flex-start; background: #0066e6; color: #fff; border: 0; border-radius: 8px; padding: 12px 22px; font: inherit; font-weight: 600; cursor: pointer; }
.primary-btn:hover:not(:disabled) { background: #0052ba; }
.primary-btn:disabled { opacity: 0.65; cursor: not-allowed; }
.primary-btn--full { width: 100%; align-self: stretch; text-align: center; }
.saved-msg { margin: 0; color: #0a7a3e; font-weight: 600; }
.error-msg { margin: 0; color: #dc2626; font-weight: 600; }
@media (max-width: 800px) { .grid-2 { grid-template-columns: 1fr; } }
</style>