import { Router } from 'express'
import type { Event, Seat, Venue } from '../../types/index'
import { loadJson } from '../utils/db'
import { fail, ok, okPaged, paginate, str } from '../utils/http'
import { filterEvents, parseQuery, toListItem } from '../utils/events'

const router = Router()

// 1) Liste — filtre / sıralama / sayfalama
router.get('/', (req, res) => {
  const items = filterEvents(parseQuery(req.query))
  const { data, meta } = paginate(items, req.query.page, req.query.limit)
  okPaged(res, data, meta)
})

// Filtre panelindeki şehir/mekan sayıları (şehir ve mekan seçimi hariç diğer filtrelere göre)
router.get('/facets', (req, res) => {
  const items = filterEvents({ ...parseQuery(req.query), city: undefined, venue: undefined })
  const count = (values: (string | undefined)[], ids: (string | undefined)[]) => {
    const map = new Map<string, { value: string; label: string; count: number }>()
    values.forEach((label, i) => {
      const value = ids[i]
      if (!value || !label) return
      const row = map.get(value) ?? { value, label, count: 0 }
      row.count++
      map.set(value, row)
    })
    return [...map.values()].sort((a, b) => b.count - a.count)
  }
  ok(res, {
    cities: count(items.map((e) => e.city), items.map((e) => e.city)),
    venues: count(items.map((e) => e.venueName), items.map((e) => e.venueId))
  })
})

// 2) Detay
router.get('/:id', (req, res) => {
  const ev = loadJson<Event[]>('events').find((e) => e.id === req.params.id || e.slug === req.params.id)
  if (!ev) return fail(res, 404, 'NOT_FOUND', 'Etkinlik bulunamadı')
  ok(res, ev)
})

// 3) Benzer etkinlikler
router.get('/:id/similar', (req, res) => {
  const events = loadJson<Event[]>('events')
  const ev = events.find((e) => e.id === req.params.id || e.slug === req.params.id)
  if (!ev) return fail(res, 404, 'NOT_FOUND', 'Etkinlik bulunamadı')
  const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 4))
  ok(res, events.filter((e) => e.id !== ev.id && e.categoryId === ev.categoryId).slice(0, limit).map(toListItem))
})

// 4) Koltuk haritası (deterministik, simüle)
router.get('/:id/seats', (req, res) => {
  const events = loadJson<Event[]>('events')
  const ev = events.find((e) => e.id === req.params.id || e.slug === req.params.id)
  if (!ev) return fail(res, 404, 'NOT_FOUND', 'Etkinlik bulunamadı')
  const sessionId = str(req.query.sessionId)
  if (!sessionId) return fail(res, 400, 'VALIDATION_ERROR', 'sessionId zorunlu')
  const session = ev.sessions.find((s) => s.id === sessionId)
  if (!session) return fail(res, 404, 'NOT_FOUND', 'Seans bulunamadı')

  const venue = loadJson<Venue[]>('venues').find((v) => v.id === ev.venueId)
  const sections = ['A', 'B', 'C']
  const seats: Seat[] = []
  sections.forEach((section, si) => {
    const tc = session.ticketCategories[Math.min(si, session.ticketCategories.length - 1)]
    for (let r = 1; r <= 8; r++) {
      for (let n = 1; n <= 10; n++) {
        const id = `${session.id}-${section}${r}-${n}`
        const hash = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
        seats.push({
          id, section, row: String(r), number: n,
          status: hash % 5 === 0 ? 'taken' : 'available',
          ticketCategoryId: tc.id
        })
      }
    }
  })
  ok(res, { venue: venue?.name ?? '', seats })
})

export default router
