`README.md`

```markdown
# Biletix Klonu — Web Programlama Dönem Projesi

Hedef site: [biletix.com](https://www.biletix.com) (etkinlik ve bilet platformu).  
Teknolojiler: Nuxt 3 · Vue 3 · TypeScript · Pinia · Express · Firebase · Atomic Design.

## Kurulum ve Çalıştırma
```bash
npm install
cp .env.example .env     # Firebase değerlerini doldur
npm run api              # Express API → http://localhost:3001/api
npm run dev              # Nuxt → http://localhost:3000
npm run test             # Vitest birim testleri (85/85)
npm run check:atomic     # Atomic Design katman denetimi
npx nuxi typecheck       # TypeScript tip kontrolü
npm run build            # SSR/uygulama derlemesi
npm run generate         # Statik üretim çıktısı