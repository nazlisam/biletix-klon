# AGENTS.md — Biletix Klonu (Web Programlama Dönem Projesi)

Bu dosya yapay zeka kodlama ajanları (Claude Code, Cursor, Copilot, Codex vb.) için kural dosyasıdır.
Her göreve başlamadan önce okunmalı, kurallar istisnasız uygulanmalıdır.

## 1. Proje özeti
- Hedef site: **biletix.com** (etkinlik/bilet satış sitesi) ön yüz klonu. Yalnızca eğitim amaçlıdır.
- "Ürün" = **Etkinlik (Event)**, "Marka/mağaza" = **Mekan (Venue)**, "Varyant" = **Bilet kategorisi / seans / koltuk**.
- Gerçek ödeme, gerçek stok ve gerçek Biletix API'si YOKTUR; bu adımlar simüle edilir.

## 2. Teknoloji yığını (değiştirme)
- Nuxt 3, Vue 3 (**yalnızca** `<script setup lang="ts">`, Options API yasak)
- TypeScript `strict: true`
- Pinia (stores/), Nuxt auto-import, Vue Router (Nuxt üzerinden)
- Express (server-api/, port 3001) — veri kaynağı yerel `data/*.json`. `json-server` KULLANMA.
- Firebase Authentication + Firestore (yalnızca `plugins/firebase.client.ts` üzerinden, istemci tarafı)
- Stil: tek bir yaklaşım seç ve tutarlı kal (örn. Tailwind veya scoped CSS + CSS değişkenleri).

## 3. Klasör yapısı
```
components/atoms/  components/molecules/  components/organisms/
layouts/ (templates)   pages/   stores/   composables/   middleware/
types/   utils/   plugins/   server-api/ (Express + data/*.json)
```

## 4. Atomic Design kuralları
- **Atom:** tek sorumlu; store/API çağrısı YOK; başka bileşen import etmez.
- **Molecule:** atom ve gerektiğinde diğer molecule'leri içerir (organism içeremez); sadece props/emits; store/API'ye doğrudan erişmez. Molecule'ler arası döngü olmaz.
- **Organism:** molecule/atom içerir; gerekirse composable veya store kullanabilir.
- **Template (layouts/):** veri içermez; yalnızca yerleşim + slot.
- **Page (pages/):** veriyi `useAsyncData`/`useFetch` ile çeker, organism'leri birleştirir.
- Bağımlılık yönü sadece yukarı: atom → molecule → organism → page. Ters import YASAK.
- Bileşen importları açık yapılır (`~/components/atoms/BaseButton.vue`); `nuxt.config.ts` içinde `pathPrefix: false` olduğundan şablonda `<BaseButton>` yazılır.
- Denetim: `npm run check:atomic` (katman ihlallerini yakalar), `npm run test` (Vitest).
- Asgari: 15 atom, 12 molecule, 8 organism, 4 layout, 5 store, 6 composable, 3 middleware.

## 5. İsimlendirme
- Bileşen dosyaları: `PascalCase.vue` (`EventCard.vue`). Atom'lar `Base`/`App` öneki alabilir.
- Composable: `useXxx.ts`. Store: `stores/auth.ts` → `useAuthStore`.
- Tipler: `PascalCase` interface/type; tipler `types/` altında merkezi tutulur.
- Rotalar: Türkçe ya da İngilizce karışmasın; tek dil seç (öneri: İngilizce slug — `/event/[id]`, `/category/[slug]`, `/venue/[slug]`).
- Commit mesajları: Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).

## 6. TypeScript kuralları
- Açık `any` YASAK (`unknown` + daralt). `@ts-ignore` YASAK; zorunluysa gerekçeli `@ts-expect-error`.
- API yanıtları, store state'leri, props/emits tipli olmalı. `defineProps<{...}>()` kullan.
- Ortak tipler `types/index.ts`; bileşene özel tipler bileşen yanında olabilir.

## 7. Render stratejisi (nuxt.config.ts → routeRules)
- **SSR:** `/`, `/category/**`, `/search`, `/event/**`, `/venue/**`, `/campaigns/**`
- **SSG (prerender):** `/about`, `/faq`, `/contact`, `/privacy`, `/returns`, `/terms`
- **CSR (`ssr: false`):** `/cart`, `/checkout/**`, `/account/**`, `/favorites`, `/seat-selection/**`
- Herkese açık sayfalarda `useSeoMeta`/`useHead` (title, description, Open Graph) zorunlu.
- Hidrasyon uyuşmazlığı olmamalı: `Date.now()`, `Math.random()`, `window` erişimini SSR'da kullanma;
  gerekirse `<ClientOnly>` veya `onMounted`.
- Veri çeken her sayfada yükleme (skeleton), hata ve boş durum ekranı olmalı.

## 8. Veri katmanı
- Katalog (etkinlik, kategori, mekan, kampanya, banner, arama): **Express JSON API** (`/api/...`).
- Kullanıcıya özel (users, carts, orders, favorites, addresses, reviews): **Firebase Firestore**.
- API istekleri yalnızca composable'lar veya page'ler içinden yapılır; atom/molecule içinde asla.
- Tüm API yanıtları `ApiResponse<T>` / `PaginatedResponse<T>` tipiyle sarılır; hata kodları tutarlı olur.
- Anahtarlar `.env` / `runtimeConfig` ile okunur; `.env.example` güncel tutulur.

## 9. YAPILMAYACAKLAR
- Gerçek Biletix API'sine istek atma / scraping. Logo, afiş, metin kopyalama (yer tutucu veya YZ üretimi görsel kullan).
- Options API, `any`, `json-server`, hazır şablon kopyalama, atom içinde store/API kullanımı.
- Gizli anahtar, Firebase service account, kişisel veri commit'leme ya da ajan bağlamına koyma.
- Çalıştırıp test etmeden commit etme; tek seferde devasa commit atma.
- Var olduğundan emin olmadığın paket/API uydurma: önce dokümantasyonu veya `package.json`'ı kontrol et.

## 10. İş akışı
1. Büyük özellikte (ödeme akışı, koltuk seçimi) önce **plan yaz**, onay al, sonra kodla.
2. Küçük adımlarla ilerle; her adım sonrası `npm run dev`, `nuxt build`, tip kontrolü (`npx nuxi typecheck`).
3. Anlamlı, küçük commit'ler at (hedef ≥ 50).
4. Önemli her istem ve sonucu `AI-LOG.md`'ye kaydet (araç, prompt, değerlendirme, elle düzeltme).
5. Emin olmadığında varsayım yapma, öğrenciye sor. Kodu anlamadan teslim edilmez; öğrenci savunmada açıklayacaktır.

## 11. Komutlar
- `npm install` · `npm run api` (Express, :3001) · `npm run dev` (Nuxt) · `npm run build` · `npm run generate`
