# Express API Uçları (server-api/, port 3001)

Tüm yanıtlar `ApiResponse<T>` veya `PaginatedResponse<T>` biçimindedir. Hata: `ApiError`.
CORS açık. Veri: `server-api/data/*.json` (en az 100 etkinlik, 10 kategori, 8 mekan).

| # | Metot | Uç | Açıklama | Parametreler |
|---|-------|----|----------|--------------|
| 1 | GET | `/api/events` | Etkinlik listesi **(filtre/sıralama/sayfalama)** | `category, city, venue, dateFrom, dateTo, minPrice, maxPrice, sort=date\|price_asc\|price_desc\|popular, page, limit` |
| 2 | GET | `/api/events/:id` | Etkinlik detayı (seanslar ve bilet kategorileri dahil) | — |
| 3 | GET | `/api/events/:id/similar` | Benzer etkinlikler | `limit` |
| 4 | GET | `/api/events/:id/seats` | Seans için koltuk haritası | `sessionId` (zorunlu) |
| 5 | GET | `/api/categories` | Kategori listesi | — |
| 6 | GET | `/api/categories/:slug` | Kategori detayı | — |
| 7 | GET | `/api/venues` | Mekan listesi | `city` |
| 8 | GET | `/api/venues/:slug` | Mekan detayı + yaklaşan etkinlikler | — |
| 9 | GET | `/api/artists/:slug` | Sanatçı detayı + etkinlikleri | — |
| 10 | GET | `/api/campaigns` | Kampanya listesi | — |
| 11 | GET | `/api/campaigns/:slug` | Kampanya detayı + etkinlikleri | `page, limit` |
| 12 | GET | `/api/banners` | Ana sayfa bannerları | — |
| 13 | GET | `/api/search` | Arama sonuçları **(filtre/sıralama/sayfalama)** | `q` (zorunlu), `category, city, sort, page, limit` |
| 14 | GET | `/api/search/suggestions` | Arama önerileri (otomatik tamamlama) | `q` (min 2 karakter) |
| 15 | GET | `/api/cities` | Etkinliği olan şehirler | — |
| 16 | GET | `/api/health` | Sağlık kontrolü | — |

## Hata kodları
- `400 BAD_REQUEST` / `VALIDATION_ERROR` — eksik veya geçersiz parametre (ör. `q` yok, `sessionId` yok)
- `404 NOT_FOUND` — kayıt yok
- `500 INTERNAL_ERROR` — beklenmeyen hata

## Örnek yanıt (`GET /api/events?category=muzik&city=Bursa&sort=date&page=1&limit=12`)
```json
{
  "success": true,
  "data": [{ "id": "evt-001", "slug": "ornek-konser", "title": "Örnek Konser", "minPrice": 450, "status": "on_sale" }],
  "meta": { "page": 1, "limit": 12, "total": 37, "totalPages": 4 }
}
```

## Önerilen dosya düzeni
```
server-api/
├── index.ts            (app, cors, error handler)
├── routes/             events.ts, categories.ts, venues.ts, artists.ts, campaigns.ts, search.ts, misc.ts
├── utils/              loadJson.ts, paginate.ts, sortEvents.ts
└── data/               events.json, categories.json, venues.json, artists.json, campaigns.json, banners.json
```
Not: Firebase işlemleri (sepet, sipariş, favori, adres, yorum) bu API'de DEĞİL, istemci tarafında Firestore üzerinden yapılır.
