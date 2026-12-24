# AI-LOG — Yapay Zeka Kullanım Günlüğü

Araçlar: Claude, Gemini (2026-12-24 itibarıyla güncellendi)

| # | Tarih | İstem / görev | Çıktı ve değerlendirme / düzeltme |
|---|---|---|---|
| 1 | 2026-12 | Organism bileşenleri | 17 organism yazıldı |
| 2 | 2026-12 | Filtre composable testi | URL'ye gereksiz `sort=date` ekleniyordu, düzeltildi |
| 3 | 2026-12 | AddressModal testi | Açıkken bağlanınca alanlar dolmuyordu, düzeltildi |
| 4 | 2026-12 | Katman denetimi | QuickPreviewModal API'yi doğrudan çağırıyordu, composable'a taşındı |
| 5 | 2026-12 | Kategori sayfası | `as never` tip zorlaması doğru tiple değiştirildi |
| 6 | 2026-12 | Detay, koltuk, sepet sayfaları | Yazıldı ve doğrulama akışına alındı |
| 7 | 2026-12 | Koltuklu bilet adedi | Adet koltuk sayısından bağımsız değişebiliyordu, engellendi |
| 8 | 2026-12 | Görseller | Rastgele picsum fotoğrafları türe uygun yerel SVG'lerle değiştirildi |
| 9 | 2026-12 | Kalan sayfalar | 28 sayfaya tamamlandı; build, generate ve tip kontrolü çalıştırıldı |
| 10 | 2026-12 | Tip kontrolü | Şablonda `readonly`/`required` otomatik içe aktarılan fonksiyonlara gidiyordu; `props.` eklendi |
| 11 | 2026-12 | Kayıt formu | Şifre tekrarı ve koşul onayı eksikti, eklendi |
| 12 | 2026-12 | Firebase `runtimeConfig` eşlemesi | `.env` değişkenleri `nuxt.config.ts` içinde `runtimeConfig.public.firebase` altına bağlandı; repoya pushlandı |
| 13 | 2026-12 | `BaseRadio` `label` desteği | Adres seçiminde boş radyo satırı sorunu `label` prop ve slot fallback'i eklenerek çözüldü |
| 14 | 2026-12 | Ödeme başarı metni | `pages/checkout/success.vue` başlığı bilet akışına uygun şekilde "Biletleriniz oluşturuldu 🎉" olarak güncellendi |
| 15 | 2026-12 | Prerender ve `generate` hatası | `/search` ve `/search/**` için `prerender: false` ve `nitro.prerender.crawlLinks: false` eklenerek `npm run generate` 500 hataları giderildi |
| 16 | 2026-12-24 | Organism birim testleri | `AddressModal` (select/textarea/`save` emit) ve `AccountSidebar` (açılır grup ve rota) testleri güncellendi; Vitest 85/85 geçti |
| 17 | 2026-12-24 | Sipariş & sepet Firestore senkronu | `useOrders.ts` içinde `await cart.clear()` eklendi; `stores/cart.ts` `syncWithUser` süreli sepet temizliğinde Firestore güncellemesi sağlandı; `plugins/firebase.client.ts` eksik config uyarısı eklendi |
| 18 | Teslim öncesi denetim: `npm run check:atomic` | Windows'ta yanlış klasör yolu yüzünden 0 dosya tarayıp "uygun" diyordu. `fileURLToPath` ile düzeltildi, hiç bileşen bulunamazsa hata verecek şekilde güncellendi |
