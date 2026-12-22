# STATE-LAYER.md — Store, Composable, Middleware, Firebase

## Pinia store'ları (5) — `stores/`
| Store | State | Önemli aksiyon / getter | Veri kaynağı |
|---|---|---|---|
| `auth` | `user, initialized, loading` | `init, login, register, logout, resetPassword, ready()` | Firebase Auth + `users` |
| `cart` | `items, expiresAt` | `addItem, updateQuantity, removeItem, syncWithUser`, `subtotal, serviceFee, total` | localStorage + `carts` |
| `favorites` | `ids` | `load, toggle` (iyimser güncelleme) | `favorites` |
| `catalog` | `categories, cities` | `fetchCategories, fetchCities` (önbellek) | Express API |
| `ui` | `modal, drawer, toasts` | `openModal, openDrawer, pushToast` | — |

## Composable'lar (15) — `composables/`
| Composable | Görev |
|---|---|
| `useFirebase` | Eklentinin sağladığı `auth` ve `db` örnekleri |
| `useAuth` | Giriş/kayıt/çıkış + toast + güvenli `?redirect=` yönlendirmesi |
| `useCart` | Sepet + toast + çekmece + bilet tutma geri sayımı |
| `useEvents` | `useEventList`, `useEvent`, `useSimilarEvents`, `useSearchResults` (SSR uyumlu `useFetch`) |
| `useEventFilters` | Filtre durumu URL query'sinde; filtre değişince sayfa 1'e döner |
| `useDebounce` | Ref değerini geciktirir |
| `useSearchSuggestions` | Debounce'lu arama önerisi |
| `useFormValidation` | Kural tabanlı form doğrulama (`utils/validators.ts`) |
| `useToast` | `success / error / info` |
| `useSeatSelection` | Koltuk haritası, seçim (en çok 6), toplam tutar |
| `useReviews` | Yorum listeleme/ekleme/silme |
| `useAddresses` | Adres CRUD |
| `useOrders` | Ödeme simülasyonu + sipariş kaydı + sipariş listesi |
| `useFavoriteToggle` | Favori ekle/çıkar; girişsizse giriş modalı, sonuç toast'u |
| `useEventPreview` | Hızlı önizleme için tek etkinliği istemcide yükler |

## Middleware (3) — `middleware/`
- `auth`: giriş yoksa `/login?redirect=...`
- `guest`: girişliyse `/account`
- `cart-not-empty`: sepet boş/süresi dolmuşsa `/cart`
Hepsi `import.meta.server` iken çıkar (CSR sayfalar; oturum yalnızca istemcide bilinir).

## Eklentiler — `plugins/`
- `firebase.client.ts`: Firebase'i başlatır (`runtimeConfig`)
- `init.client.ts`: oturumu dinler; giriş/çıkışta sepet ve favorileri senkronlar

## Kullanım örnekleri
```vue
<!-- Sayfa: middleware ve composable -->
<script setup lang="ts">
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'] })
const { items, total, countdown } = useCart()
</script>
```
```ts
// Form doğrulama
const { values, errors, validate } = useFormValidation(
  { email: '', password: '' },
  { email: [required(), email()], password: [required(), minLength(6)] }
)
```

## Firestore güvenlik kuralları
`firestore.rules`: kullanıcı yalnızca kendi `users`, `carts`, `favorites`, `addresses`, `orders` kayıtlarına erişir; `reviews` herkese okunur, yazma/silme sahibine özel.
Firebase konsolunda Firestore → Rules bölümüne yapıştır (ya da `firebase deploy --only firestore:rules`).

## Test notları
- Ödeme simülasyonu: kart numarası `0000` ile bitiyorsa "Kart reddedildi" senaryosu. Geçerli test kartı: `4242 4242 4242 4242`.
- Firestore sorguları tek alanlı `where` kullanır, bu yüzden composite index gerekmez (sıralama istemcide yapılır).
