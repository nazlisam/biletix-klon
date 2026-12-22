import { Router } from 'express'
import type { Artist, Banner, Campaign, Category, Event, Venue } from '../../types/index'
import { loadJson } from '../utils/db'
import { fail, ok, okPaged, paginate, norm, str } from '../utils/http'
import { toListItem } from '../utils/events'

const router = Router()

// 5) Kategoriler
router.get('/categories', (_req, res) => ok(res, loadJson<Category[]>('categories')))

// 6) Kategori detay
router.get('/categories/:slug', (req, res) => {
  const c = loadJson<Category[]>('categories').find((x) => x.slug === req.params.slug)
  if (!c) return fail(res, 404, 'NOT_FOUND', 'Kategori bulunamadı')
  ok(res, c)
})

// 7) Mekanlar
router.get('/venues', (req, res) => {
  const city = str(req.query.city)
  const venues = loadJson<Venue[]>('venues').filter((v) => !city || norm(v.city) === norm(city))
  ok(res, venues)
})

// 8) Mekan detay + yaklaşan etkinlikler
router.get('/venues/:slug', (req, res) => {
  const v = loadJson<Venue[]>('venues').find((x) => x.slug === req.params.slug)
  if (!v) return fail(res, 404, 'NOT_FOUND', 'Mekan bulunamadı')
  const events = loadJson<Event[]>('events').filter((e) => e.venueId === v.id).map(toListItem)
  ok(res, { venue: v, events })
})

// 9) Sanatçı detay
router.get('/artists/:slug', (req, res) => {
  const a = loadJson<Artist[]>('artists').find((x) => x.slug === req.params.slug)
  if (!a) return fail(res, 404, 'NOT_FOUND', 'Sanatçı bulunamadı')
  const events = loadJson<Event[]>('events').filter((e) => e.artistIds.includes(a.id)).map(toListItem)
  ok(res, { artist: a, events })
})

// 10) Kampanyalar
router.get('/campaigns', (_req, res) => ok(res, loadJson<Campaign[]>('campaigns')))

// 11) Kampanya detay + etkinlikler (sayfalı)
router.get('/campaigns/:slug', (req, res) => {
  const c = loadJson<Campaign[]>('campaigns').find((x) => x.slug === req.params.slug)
  if (!c) return fail(res, 404, 'NOT_FOUND', 'Kampanya bulunamadı')
  const events = loadJson<Event[]>('events').filter((e) => c.eventIds.includes(e.id)).map(toListItem)
  const { data, meta } = paginate(events, req.query.page, req.query.limit)
  res.json({ success: true, data: { campaign: c, events: data }, meta })
})

// 12) Bannerlar
router.get('/banners', (_req, res) => {
  ok(res, loadJson<Banner[]>('banners').sort((a, b) => a.order - b.order))
})

// 15) Şehirler
router.get('/cities', (_req, res) => {
  const cities = [...new Set(loadJson<Event[]>('events').map((e) => e.city))].sort((a, b) => a.localeCompare(b, 'tr'))
  ok(res, cities)
})

// 16) Sağlık
router.get('/health', (_req, res) => ok(res, { status: 'ok', time: new Date().toISOString() }))

export { okPaged }
export default router
