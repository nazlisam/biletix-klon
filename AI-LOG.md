# AI-LOG — Yapay zeka kullanım günlüğü (TASLAK: tarihleri ve kendi düzeltmelerini ekle)
Araç: Claude

| # | İstem / görev | Çıktı ve değerlendirme / düzeltme |
|---|---|---|
| 1 | Organism bileşenleri | 17 organism yazıldı |
| 2 | Filtre composable testi | URL'ye gereksiz `sort=date` ekleniyordu, düzeltildi |
| 3 | AddressModal testi | Açıkken bağlanınca alanlar dolmuyordu, düzeltildi |
| 4 | Katman denetimi | QuickPreviewModal API'yi doğrudan çağırıyordu, composable'a taşındı |
| 5 | Kategori sayfası | `as never` tip zorlaması doğru tiple değiştirildi |
| 6 | Detay, koltuk, sepet sayfaları | Yazıldı, henüz çalıştırılıp doğrulanmadı |
| 7 | Koltuklu bilet adedi | Adet koltuk sayısından bağımsız değişebiliyordu, engellendi |
| 8 | Görseller | Rastgele picsum fotoğrafları türe uygun yerel SVG'lerle değiştirildi |
| 9 | Kalan sayfalar | 28 sayfaya tamamlandı; build, generate ve tip kontrolü çalıştırıldı |
| 10 | Tip kontrolü | Şablonda `readonly`/`required` otomatik içe aktarılan fonksiyonlara gidiyordu; `props.` eklendi |
| 11 | Kayıt formu | Şifre tekrarı ve koşul onayı eksikti, eklendi |
