# Biletix Klonu — Web Programlama Dönem Projesi

Hedef site: biletix.com (etkinlik/bilet). Nuxt 3 · Vue 3 · TypeScript · Pinia · Express · Firebase · Atomic Design.

## Kurulum
```bash
npm install
cp .env.example .env     # Firebase değerlerini doldur
npm run data             # (isteğe bağlı) örnek veriyi yeniden üretir: 100 etkinlik, 10 kategori, 8 mekan
npm run api              # Express API → http://localhost:3001/api
npm run dev              # Nuxt → http://localhost:3000
npm run test             # Vitest birim testleri
npm run check:atomic     # Atomic Design katman denetimi
```

## Durum
- [x] Nuxt iskeleti, routeRules, 4 layout
- [x] Express API (16 uç) + örnek JSON veri
- [x] Merkezi tipler (`types/index.ts`)
- [x] 18 atom bileşeni + Vitest birim testleri (`npm run test`)
- [x] 17 molecule bileşeni (46 birim test, `npm run check:atomic` ile katman denetimi)
- [x] 17 organism, 4 layout, `app.vue` (modal/çekmece/toast), ana sayfa ve kategori sayfası (83 birim test)
- [ ] Kalan sayfalar: etkinlik detay, arama, mekan, kampanya, koltuk seçimi, sepet, ödeme, giriş/kayıt, hesap, statik, 404
- [x] Pinia store'ları (5), composable'lar (15), middleware'ler (3), Firebase eklentisi, Firestore kuralları (bkz. `STATE-LAYER.md`)
- [ ] Sayfalar, Firebase Auth/Firestore, modal ve çekmeceler
- [ ] README'yi sayfa-render tablosu ve bilinen eksiklerle tamamla

API uçları için `API-ENDPOINTS.md`, ajan kuralları için `AGENTS.md`'ye bak.

## Sayfalar ve render modları
| Mod | Sayfalar | Gerekçe |
|---|---|---|
| SSR | `/`, `/category/[slug]`, `/search`, `/event/[id]`, `/venue/[slug]`, `/campaigns`, `/campaigns/[slug]` | SEO, sık değişen içerik |
| SSG | `/about`, `/faq`, `/contact`, `/privacy`, `/returns`, `/terms` | Nadiren değişen içerik |
| CSR | `/cart`, `/checkout`, `/checkout/delivery`, `/checkout/payment`, `/checkout/success`, `/account`, `/account/orders`, `/account/orders/[id]`, `/account/addresses`, `/account/reviews`, `/favorites`, `/seat-selection/[id]` | Kullanıcıya özel |
| Varsayılan (SSR) | `/login`, `/register`, `/forgot-password` | Giriş formları |

Hata sayfası: `error.vue` (404 ve genel hata).

## Teslim
`bash scripts/paketle.sh isim_soyisim_numara video.mp4 github-adresi`

## Bilinen eksikler
- Firebase'li akışlar için `.env` doldurulmalı ve `firestore.rules` yüklenmeli.
- Görseller tür bazlı çizimlerdir.
