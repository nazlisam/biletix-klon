// Spor ve aile sekmeleri dolsun diye bu kategorilere 10'ar örnek etkinlik ekler (tekrar çalıştırmak güvenli)
import { readFileSync, writeFileSync } from 'node:fs'
const file = 'server-api/data/events.json'
const events = JSON.parse(readFileSync(file, 'utf8'))
if (!events.some((e) => e.id === 'evt-101')) {
  let n = 100
  for (const e of events.filter((x) => ['cat-04', 'cat-05'].includes(x.categoryId))) {
    const id = `evt-${++n}`
    const copy = JSON.parse(JSON.stringify(e).replaceAll(e.id, id))
    copy.slug = `${e.slug}-ek-${n}`
    copy.title = `${e.title} (2. Seans)`
    for (const s of copy.sessions) s.startsAt = new Date(new Date(s.startsAt).getTime() + 7 * 86400000).toISOString()
    events.push(copy)
  }
  writeFileSync(file, JSON.stringify(events, null, 2))
}
