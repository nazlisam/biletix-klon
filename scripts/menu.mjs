// Açılır menü verisi + görselleri üretir, alt türlere uygun örnek etkinlik adları/etiketleri yazar
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const events = JSON.parse(readFileSync('server-api/data/events.json', 'utf8'))
mkdirSync('public/img/menu', { recursive: true })

// [alt tür, simge, kategori kimliği, etkinlik sayısı, etkinlik adı]  (sayı 0: kategori sayfasına gider)
const menu = [
  ['Futbol', 'spor', [['Süper Lig', '⚽', 'cat-04', 2, 'Süper Lig Maçı'], ['Kupa Maçları', '🏆', 'cat-04', 2, 'Kupa Maçı'], ['Milli Maçlar', '🥅', 'cat-04', 1, 'Milli Maç']]],
  ['Müzik', 'muzik', [['Pop', '🎤', 'cat-01', 3, 'Pop Konseri'], ['Rock', '🎸', 'cat-01', 2, 'Rock Gecesi'], ['Caz', '🎷', 'cat-01', 2, 'Caz Akşamı'], ['Klasik', '🎻', 'cat-08', 5, 'Klasik Müzik Resitali'], ['Alternatif', '🥁', 'cat-01', 2, 'Alternatif Sahne']]],
  ['Sahne', 'tiyatro', [['Tiyatro', '🎭', 'cat-02', 0], ['Stand-up', '🎙️', 'cat-03', 0], ['Opera & Bale', '🩰', 'cat-08', 5, 'Opera & Bale Galası'], ['Dans', '💃', 'cat-09', 0]]],
  ['Spor', 'spor', [['Futbol', '⚽', 'cat-04', -1], ['Basketbol', '🏀', 'cat-04', 2, 'Basketbol Maçı'], ['Voleybol', '🏐', 'cat-04', 2, 'Voleybol Maçı'], ['Motor Sporları', '🏎️', 'cat-04', 1, 'Motor Sporları Yarışı']]],
  ['Aile', 'aile-ve-cocuk', [['Gösteri', '✨', 'cat-05', 2, 'Çocuk Gösterisi'], ['Sirk', '🎪', 'cat-05', 2, 'Sirk'], ['Çocuk Tiyatrosu', '🎭', 'cat-05', 2, 'Çocuk Tiyatrosu'], ['Müzikli Gösteri', '🎶', 'cat-05', 1, 'Müzikli Gösteri'], ['Hayvanat Bahçesi', '🐘', 'cat-05', 1, 'Hayvanat Bahçesi Gezisi'], ['Tema Park', '🎡', 'cat-05', 1, 'Tema Park Bileti'], ['Eğlence Merkezi', '🎠', 'cat-05', 1, 'Eğlence Merkezi Bileti']]],
  ['Eğitim ve Fazlası', 'sanat-ve-sergi', [['Müze & Sergi', '🖼️', 'cat-07', 0], ['Kulüp', '🪩', 'cat-10', 5, 'Kulüp Gecesi'], ['Komedi', '😂', 'cat-03', 0], ['Rap-Hiphop', '🎧', 'cat-01', 1, 'Rap-Hiphop Konseri'], ['Açıkhava', '🌳', 'cat-06', 5, 'Açıkhava Buluşması'], ['Festival Zamanı', '🎉', 'cat-06', 0]]]
]
const slugOf = { 'cat-02': 'tiyatro', 'cat-03': 'stand-up', 'cat-06': 'festival', 'cat-07': 'sanat-ve-sergi', 'cat-09': 'dans' }
const used = {}
let n = 0
const out = menu.map(([label, slug, items]) => ({
  label, slug,
  items: items.map(([name, icon, cat, count, title]) => {
    const pool = events.filter((e) => e.categoryId === cat)
    for (let i = 0; i < count; i++) {
      const e = pool[(used[cat] = (used[cat] ?? 0) + 1) - 1]
      if (!e) break
      if (e.tags.includes(name)) continue
      const who = e.tags[2]?.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') ?? ''
      e.title = cat === 'cat-04' ? `${e.city} ${title}` : `${title}: ${e.title.split(' ').slice(0, 2).join(' ') || who}`.replace(/: .*(Maçı|Bileti)$/, '')
      e.tags = [...e.tags.slice(0, 3), name, ...(['Süper Lig', 'Kupa Maçları', 'Milli Maçlar'].includes(name) ? ['Futbol'] : [])]
    }
    const file = `menu/${n++}`
    writeFileSync(`public/img/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="100%" height="100%" fill="hsl(${(n * 47) % 360},60%,32%)"/><text x="160" y="90" font-size="80" text-anchor="middle" dominant-baseline="central">${icon}</text></svg>`)
    const image = existsSync(`public/img/${file}.jpg`) ? `/img/${file}.jpg` : `/img/${file}.svg`
    return { name, image, to: count ? `/search?q=${encodeURIComponent(name)}` : `/category/${slugOf[cat]}` }
  })
}))
out[0].items = [] // Futbol'da açılır menü yok
writeFileSync('utils/menu.json', JSON.stringify(out, null, 2))
writeFileSync('server-api/data/events.json', JSON.stringify(events, null, 2))
