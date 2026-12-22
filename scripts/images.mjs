// Etkinlik türüne uygun yerel SVG görselleri üretir ve data/*.json adreslerini günceller
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const read = (n) => JSON.parse(readFileSync(`server-api/data/${n}.json`, 'utf8'))
const save = (n, d) => writeFileSync(`server-api/data/${n}.json`, JSON.stringify(d, null, 2))
mkdirSync('public/img', { recursive: true })

const icons = [[/opera/i, '🎻'], [/dans/i, '💃'], [/eğlence/i, '🎡'], [/müzik|konser/i, '🎸'], [/tiyatro/i, '🎭'], [/spor/i, '🏆'], [/stand|komedi/i, '🎤'], [/festival/i, '🎪'],
  [/çocuk|aile/i, '🎈'], [/opera|bale/i, '🩰'], [/sinema|film/i, '🎬'], [/müze|sergi/i, '🖼️'], [/atölye|eğitim|seminer/i, '🎨']]
const icon = (t) => icons.find(([re]) => re.test(t))?.[1] ?? '🎟️'

function svg(file, emoji, w, h, hue) {
  writeFileSync(`public/img/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue},65%,42%)"/><stop offset="1" stop-color="hsl(${hue + 50},70%,18%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" font-size="${Math.min(w, h) * 0.4}" text-anchor="middle" dominant-baseline="central">${emoji}</text></svg>`)
  return `/img/${file}.svg`
}

const categories = read('categories')
const byId = Object.fromEntries(categories.map((c, i) => {
  const url = existsSync(`public/img/${c.id}.jpg`) ? `/img/${c.id}.jpg` : svg(c.id, icon(c.name), 600, 800, i * 36)
  console.log(c.name, icon(c.name))
  return [c.id, url]
}))
save('events', read('events').map((e) => ({ ...e, imageUrl: byId[e.categoryId], gallery: [byId[e.categoryId]] })))
for (const [name, emoji, w, h] of [['artists', '🎤', 400, 400], ['venues', '🏟️', 800, 500], ['campaigns', '🏷️', 1000, 400], ['banners', '🎟️', 1400, 450]]) {
  const url = svg(name, emoji, w, h, 220)
  save(name, read(name).map((x) => ({ ...x, imageUrl: url })))
}
