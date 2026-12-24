// Örnek veri üretici: 100 etkinlik, 10 kategori, 8 mekan, 20 sanatçı, 4 kampanya, 5 banner.
// Tüm isimler ve görseller kurgusal/yer tutucudur (gerçek Biletix içeriği kopyalanmaz).
import { existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
mkdirSync(out, { recursive: true })

// KORUMA: Bu betik tüm veriyi SIFIRDAN üretir ve elle seçilmiş gerçek görselleri rastgele (picsum) görsellerle ezer.
// Yanlışlıkla çalıştırılmasın diye mevcut veri varsa --force olmadan durur.
if (existsSync(join(out, 'events.json')) && !process.argv.includes('--force')) {
  console.error('✗ server-api/data/events.json zaten var. Bu komut elle seçilen görselleri SİLER (rastgele picsum görselleri koyar).\n  Gerçekten sıfırlamak için: node server-api/scripts/generate-data.mjs --force')
  process.exit(1)
}

let seed = 20270101
const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
const pick = (a) => a[Math.floor(rnd() * a.length)]
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1))
const pad = (n, l = 3) => String(n).padStart(l, '0')
const slugify = (s) =>
  s.toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u')
    .replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/&/g, 've').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const img = (seedStr, w = 600, h = 800) => `https://picsum.photos/seed/${seedStr}/${w}/${h}`

const catDefs = [
  ['Müzik', 'music', 350, ['Konseri', 'Canlı', 'Akustik Gece', 'Turnesi']],
  ['Tiyatro', 'theatre', 250, ['Oyunu', 'Sahne', 'Komedi Gecesi', 'Dram']],
  ['Stand-up', 'mic', 300, ['Stand-up Gecesi', 'Solo Gösteri', 'Açık Mikrofon']],
  ['Spor', 'trophy', 200, ['Maçı', 'Şampiyonası', 'Turnuvası']],
  ['Aile & Çocuk', 'family', 180, ['Çocuk Tiyatrosu', 'Masal Atölyesi', 'Gösterisi']],
  ['Festival', 'festival', 600, ['Festivali', 'Açık Hava Festivali', 'Müzik Günleri']],
  ['Sanat & Sergi', 'palette', 120, ['Sergisi', 'Atölyesi', 'Müze Gecesi']],
  ['Klasik Müzik & Opera', 'violin', 400, ['Senfoni Gecesi', 'Resital', 'Opera Galası']],
  ['Dans', 'dance', 280, ['Dans Gösterisi', 'Bale Gecesi', 'Halk Oyunları']],
  ['Eğlence', 'sparkles', 220, ['Gecesi', 'Show', 'Özel Gala']]
]
const categories = catDefs.map(([name, icon], i) => ({
  id: `cat-${pad(i + 1, 2)}`, slug: slugify(name), name, icon, eventCount: 0
}))

const cities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya']
const venueDefs = [
  ['Aurora Sahnesi', 'İstanbul', 2200], ['Mavi Salon', 'İstanbul', 900], ['Başkent Kültür Merkezi', 'Ankara', 1800],
  ['Ege Açık Hava Tiyatrosu', 'İzmir', 3000], ['Zeytin Sanat Merkezi', 'İzmir', 650], ['Yeşil Kent Konser Salonu', 'Bursa', 1200],
  ['Akdeniz Arena', 'Antalya', 5000], ['Çınar Kongre ve Gösteri', 'Ankara', 1500]
]
const venues = venueDefs.map(([name, city, capacity], i) => ({
  id: `ven-${pad(i + 1, 2)}`, slug: slugify(name), name, city,
  address: `${name}, ${city}`, capacity, imageUrl: img(`venue-${i + 1}`, 800, 500),
  description: `${name}, ${city} şehrinin önemli sahnelerinden biridir (örnek veri).`
}))

const firsts = ['Elif', 'Mert', 'Deniz', 'Selin', 'Kaan', 'Zeynep', 'Baran', 'Ece', 'Arda', 'Nehir']
const lasts = ['Yalın', 'Karaca', 'Demirci', 'Aksoy', 'Tunç', 'Erdem', 'Sarı', 'Kılıç', 'Aydın', 'Çetin']
const artists = []
const used = new Set()
while (artists.length < 20) {
  const name = `${pick(firsts)} ${pick(lasts)}`
  if (used.has(name)) continue
  used.add(name)
  const i = artists.length + 1
  artists.push({ id: `art-${pad(i, 2)}`, slug: slugify(name), name, imageUrl: img(`artist-${i}`, 400, 400), bio: `${name} (kurgusal sanatçı, örnek veri).` })
}

const events = []
let n = 1
for (let ci = 0; ci < categories.length; ci++) {
  const [cname, , base, suffixes] = catDefs[ci]
  for (let k = 0; k < 10; k++) {
    const artist = pick(artists)
    const venue = pick(venues)
    const id = `evt-${pad(n)}`
    const title = `${artist.name} ${pick(suffixes)}`
    const sessionCount = int(1, 3)
    const day0 = int(5, 220)
    const sessions = []
    for (let s = 0; s < sessionCount; s++) {
      const d = new Date(Date.UTC(2027, 0, 1 + day0 + s * int(1, 7), int(18, 21), pick([0, 30])))
      const tcCount = int(2, 4)
      const ticketCategories = Array.from({ length: tcCount }, (_, t) => ({
        id: `${id}-s${s + 1}-tc${t + 1}`,
        name: ['Kategori 1', 'Kategori 2', 'Kategori 3', 'Ayakta'][t],
        price: Math.round((base * (1.6 - t * 0.35) * (0.8 + rnd() * 0.5)) / 5) * 5,
        currency: 'TRY',
        available: int(0, 200)
      }))
      sessions.push({ id: `${id}-s${s + 1}`, startsAt: d.toISOString(), ticketCategories })
    }
    const minPrice = Math.min(...sessions.flatMap((s) => s.ticketCategories.map((t) => t.price)))
    const r = rnd()
    events.push({
      id, slug: `${slugify(title)}-${pad(n)}`, title, categoryId: categories[ci].id, venueId: venue.id,
      artistIds: [artist.id], city: venue.city, imageUrl: img(id), gallery: [img(`${id}-a`), img(`${id}-b`)],
      description: `${title} — ${venue.name}, ${venue.city}. Bu bir örnek etkinlik açıklamasıdır; gerçek Biletix içeriği değildir.`,
      minPrice, status: r < 0.06 ? 'sold_out' : r < 0.12 ? 'coming_soon' : 'on_sale',
      ageLimit: cname === 'Aile & Çocuk' ? 0 : pick([0, 0, 12, 18]),
      rating: Math.round((3.5 + rnd() * 1.5) * 10) / 10, reviewCount: int(3, 480), sessions,
      tags: [slugify(cname), slugify(venue.city), slugify(artist.name)]
    })
    categories[ci].eventCount++
    n++
  }
}

const campaigns = [
  ['Yılbaşı Konserleri', '%20 İndirim'], ['Öğrenciye Özel Biletler', '%15 İndirim'],
  ['Hafta Sonu Tiyatro Fırsatı', '2 al 1 öde'], ['Aile Günleri', 'Çocuklara %30']
].map(([title, label], i) => ({
  id: `cmp-${pad(i + 1, 2)}`, slug: slugify(title), title, description: `${title} kampanyası (örnek veri).`,
  imageUrl: img(`campaign-${i + 1}`, 1000, 400), discountLabel: label,
  eventIds: events.filter((_, idx) => idx % 4 === i).slice(0, 12).map((e) => e.id), validUntil: '2027-06-30T23:59:59.000Z'
}))

const banners = Array.from({ length: 5 }, (_, i) => ({
  id: `ban-${pad(i + 1, 2)}`, title: `Banner ${i + 1}`, imageUrl: img(`banner-${i + 1}`, 1400, 450),
  linkTo: i < 4 ? `/campaigns/${campaigns[i].slug}` : `/event/${events[i * 7].id}`, order: i + 1
}))

const write = (name, data) => writeFileSync(join(out, `${name}.json`), JSON.stringify(data, null, 2))
write('events', events); write('categories', categories); write('venues', venues)
write('artists', artists); write('campaigns', campaigns); write('banners', banners)
console.log(`events=${events.length} categories=${categories.length} venues=${venues.length} artists=${artists.length}`)
