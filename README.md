# Biletix Klonu — Web Programlama Dönem Projesi

Hedef site: biletix.com (etkinlik/bilet). Nuxt 3 · Vue 3 · TypeScript · Pinia · Express · Firebase · Atomic Design.

## Kurulum
```bash
npm install
cp .env.example .env     # Firebase değerlerini doldur
npm run api              # Express API → http://localhost:3001/api
npm run dev              # Nuxt → http://localhost:3000
npm run test             # Vitest birim testleri
npm run check:atomic     # Atomic Design katman denetimi
```

## Neden Biletix?
Katalog, filtreleme, bilet seçimi, sepet ve çok adımlı ödeme içerdiği için en az 15 sayfalık bir e-ticaret akışına uygundur.

## Klasör yapısı
- components/ (atoms, molecules, organisms)
- layouts/, pages/, stores/, composables/, middleware/, plugins/
- types/, utils/, server-api/ (Express + JSON), tests/, scripts/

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
- Firebase akışları için .env doldurulmalı ve firestore.rules yayınlanmalıdır.
- Görseller temsilidir; hedef sitenin fotoğrafları kullanılmamıştır.
- "24 Saat İçinde" bölümü, veriler kurgusal olduğu için en yakın tarihli etkinlikleri gösterir.
- Ödeme ve stok simülasyondur.
