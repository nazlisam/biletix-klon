# COMPONENTS.md — Bileşen Envanteri ve Bağımlılık Haritası

Asgari: **15 atom · 12 molecule · 8 organism · 4 layout**. Bu listede: **18 atom · 16 molecule · 17 organism · 4 layout**.
Yön kuralı: atom → molecule → organism → page. Ters import yok. `npm run check:atomic` bunu otomatik denetler.

| Katman | Kural |
|---|---|
| Atom | Tek sorumlu. Store/API yok. Başka bileşen import etmez. |
| Molecule | Atom (ve gerekirse diğer molecule'ler) içerir; organism içeremez. Sadece props/emits. Store/API yok. |
| Organism | Atom + molecule içerir. Composable ve store kullanabilir. |
| Layout | Veri yok. Yerleşim + slot. |
| Page | Veriyi çeker (`useFetch`/`useAsyncData`), organism'leri birleştirir. |

## 1. Atomlar (`components/atoms/`) — 18

| # | Bileşen | Props / emits (özet) | Kullanıldığı yer |
|---|---|---|---|
| 1 | `BaseButton` | `variant, size, loading, disabled, to?` | her yerde |
| 2 | `BaseInput` | `modelValue, type, placeholder, error` / `update:modelValue` | form, arama |
| 3 | `BaseTextarea` | `modelValue, rows, error` | yorum, iletişim |
| 4 | `BaseSelect` | `modelValue, options` | sıralama, şehir, adres |
| 5 | `BaseCheckbox` | `modelValue, label` | filtre, kayıt (koşullar) |
| 6 | `BaseRadio` | `modelValue, value, label` | ödeme/teslimat seçimi |
| 7 | `BaseBadge` | `variant` (slot) | durum: Tükendi, Yakında, İndirim |
| 8 | `BaseIcon` | `name, size` | her yerde |
| 9 | `BaseRating` | `value, count?, readonly` / `update:value` | kart, detay, yorum |
| 10 | `BasePrice` | `amount, currency='TRY', old?` | kart, sepet, özet |
| 11 | `BaseTag` | `label, removable` / `remove` | aktif filtreler, etiketler |
| 12 | `BaseSpinner` | `size` | yükleme durumları |
| 13 | `BaseSkeleton` | `width, height, rounded` | liste/detay yüklenirken |
| 14 | `BaseImage` | `src, alt, ratio, fallback` | kart, galeri, banner |
| 15 | `BaseAvatar` | `name, src?` | hesap, yorum |
| 16 | `BaseDivider` | `vertical` | menü, özet |
| 17 | `BaseLogo` | `variant` | header, footer, auth |
| 18 | `BaseOverlay` | `open` / `close` | modal ve çekmece arka planı |

## 2. Molecule'ler (`components/molecules/`) — 16

| # | Bileşen | İçerir (atom) | Props / emits | Kullanıldığı yer |
|---|---|---|---|---|
| 1 | `SearchBar` | Input, Icon, Button | `modelValue, suggestions` / `submit, select` | header |
| 2 | `FormField` | label + Input/Select/Textarea + hata | `label, error, hint` | tüm formlar |
| 3 | `QuantitySelector` | Button, Input | `modelValue, min, max` / `update:modelValue` | sepet, bilet seçimi |
| 4 | `Breadcrumb` | Link, Icon | `items` | detay, kategori |
| 5 | `Pagination` | Button | `page, totalPages` / `change` | listeleme, arama |
| 6 | `SortSelect` | Select | `modelValue, options` | listeleme, arama |
| 7 | `PriceRange` | Input | `min, max` / `update` | filtre |
| 8 | `EventMeta` | Icon | `date, venue, city` | kart, detay, sipariş |
| 9 | `EventCard` | Image, Badge, Price, Rating, EventMeta, FavoriteButton | `event, isFavorite` / `toggle-favorite, quick-view` | grid, benzer etkinlikler |
| 10 | `FavoriteButton` | Icon, Button | `active` / `toggle` | kart, detay |
| 11 | `TicketCategoryRow` | Price, Badge, QuantitySelector | `category` / `change` | etkinlik detay, koltuk seçimi |
| 12 | `CartItem` | Image, Price, QuantitySelector, Button | `item` / `update-quantity, remove` | sepet, mini sepet |
| 13 | `StepIndicator` | Icon | `steps, current` | checkout layout |
| 14 | `ReviewItem` | Avatar, Rating | `review` | detay, yorumlarım |
| 15 | `EmptyState` / `ErrorState` | Icon, Button | `title, message, action` / `retry` | tüm veri sayfaları |
| 16 | `ToastItem` | Icon, Button | `toast` / `close` | toast sistemi |

> Molecule store'a bakmaz: favori ve sepet işlemleri `emit` ile yukarı çıkar, organism veya page store'u çağırır.
> `EmptyState` ve `ErrorState` sayım için ikiye ayrılabilir (17 molecule).

## 3. Organism'ler (`components/organisms/`) — 17

| # | Bileşen | İçerir | Store / composable | Kullanıldığı yer |
|---|---|---|---|---|
| 1 | `AppHeader` | Logo, SearchBar, Button, Icon | `useAuthStore`, `useCartStore`, `useUiStore`, `useSearchSuggestions` | default layout |
| 2 | `AppFooter` | Logo, Link, Divider | — | default layout |
| 3 | `HeroCarousel` | Image, Button | — | ana sayfa |
| 4 | `EventGrid` | EventCard, Skeleton, EmptyState, ErrorState | `useFavoriteToggle`, `useUiStore` | ana sayfa, kategori, arama, mekan, kampanya |
| 5 | `FilterSidebar` | Checkbox, PriceRange, Select, Tag | `useEventFilters` | kategori, arama (masaüstü) |
| 6 | `FilterDrawer` | FilterSidebar içeriği, DrawerHeader | `useUiStore` | mobil filtre paneli |
| 7 | `MiniCartDrawer` | CartItem, Price, Button, EmptyState | `useCartStore`, `useUiStore` | header'dan açılır |
| 8 | `MobileMenuDrawer` | Link, Icon, Divider | `useAuthStore`, `useUiStore` | mobil menü |
| 9 | `LoginModal` | FormField, Button | `useAuth`, `useFormValidation` | giriş modalı |
| 10 | `AddressModal` | FormField, Select, Button | `useFormValidation`, adres composable'ı | ödeme, adreslerim |
| 11 | `QuickPreviewModal` | Image, Price, Rating, EventMeta, Button | `useEventPreview`, `useUiStore` | kartlardan hızlı önizleme |
| 12 | `EventHero` | Image, Badge, EventMeta, Rating, FavoriteButton | `useFavoriteToggle` | etkinlik detay |
| 13 | `SeatMap` | koltuk düğmeleri (saf sunum; seçim mantığı sayfada `useSeatSelection` ile) | — | koltuk seçimi |
| 14 | `CheckoutSummary` | CartItem, Price, Button | `useCartStore` | checkout, sepet |
| 15 | `AccountSidebar` | Avatar, Link, Icon | `useAuthStore` | account layout |
| 16 | `ReviewList` | ReviewItem, Rating, Textarea, Button | `useReviews` | etkinlik detay, yorumlarım |
| 17 | `ToastContainer` | ToastItem | `useUiStore` / `useToast` | app.vue |

## 4. Layout (template) eşlemesi

| Layout | İçerir | Kullanan sayfalar |
|---|---|---|
| `default` | AppHeader, AppFooter, slot | alışveriş ve bilgilendirme sayfaları |
| `auth` | Logo, slot (sade) | giriş, kayıt, şifre sıfırlama |
| `checkout` | StepIndicator, slot | ödeme adımları, onay |
| `account` | AccountSidebar, slot | profil, siparişler, adresler, favoriler, yorumlar |

## 5. Bağımlılık haritası

```
Page ──────────────► Organism ─────────► Molecule ─────────► Atom
 │ useFetch            │ store/composable   │ yalnızca props/emit  │ saf arayüz
 │                     │                    │
 └► Layout (slot)      └► Pinia stores      └► (store/API yok)
```

Örnek zincir (etkinlik listesi):
`pages/category/[slug].vue` → `EventGrid` (organism) → `EventCard` (molecule) → `BaseImage`, `BasePrice`, `BaseRating`, `BaseBadge` (atom)

Örnek zincir (sepet çekmecesi):
`AppHeader` → `MiniCartDrawer` (organism) → `CartItem` (molecule) → `QuantitySelector` → `BaseButton`, `BaseInput` (atom)

## 6. Sayfa → organism matrisi (özet)

| Sayfa | Organism'ler |
|---|---|
| Ana sayfa | HeroCarousel, EventGrid |
| Kategori / Arama | FilterSidebar, FilterDrawer, EventGrid |
| Etkinlik detay | EventHero, ReviewList, EventGrid (benzer) |
| Mekan / Kampanya | EventGrid |
| Koltuk seçimi | SeatMap, CheckoutSummary |
| Sepet / Ödeme | CheckoutSummary, AddressModal |
| Hesap sayfaları | AccountSidebar, ReviewList |
| Her sayfa | AppHeader, AppFooter, ToastContainer, MiniCartDrawer, LoginModal |

## 7. Bu listeden çıkan store ve composable'lar

**Store (5):** `auth`, `cart`, `favorites`, `catalog` (kategori/şehir cache'i), `ui` (modal, drawer, toast).
**Composable (15):** `useFirebase`, `useAuth`, `useCart`, `useEvents`, `useEventFilters`, `useDebounce`, `useSearchSuggestions`, `useFormValidation`, `useToast`, `useSeatSelection`, `useReviews`, `useAddresses`, `useOrders`, `useFavoriteToggle`, `useEventPreview`.
**Middleware (3):** `auth`, `guest`, `cart-not-empty`.

## 8. Uygulama durumu

Atom 18/18 ✓ · Molecule 17/17 ✓ · Organism 17/17 ✓ · Layout 4/4 ✓ (`app.vue` genel modal/çekmeceleri barındırır).
`npm run check:atomic` → 52 bileşen kurallara uygun. `npm run test` → 83 birim test.

## 9. Önerilen yapım sırası (arşiv)

1. Atomlar (1–18), her biri küçük bir commit
2. Molecule'ler, önce `FormField`, `EventCard`, `CartItem`
3. `default` layout + `AppHeader` / `AppFooter`
4. `EventGrid` ile ana sayfa ve kategori sayfası (SSR)
5. Store'lar ve composable'lar
6. Kalan organism'ler, sayfa sayfa
