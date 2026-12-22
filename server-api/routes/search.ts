import { Router } from 'express'
import type { Artist, Category, Event, SearchSuggestion, Venue } from '../../types/index'
import { loadJson } from '../utils/db'
import { fail, ok, okPaged, paginate, norm, str } from '../utils/http'
import { filterEvents, parseQuery } from '../utils/events'

const router = Router()

// 13) Arama — filtre / sıralama / sayfalama
router.get('/', (req, res) => {
  const q = str(req.query.q)
  if (!q) return fail(res, 400, 'VALIDATION_ERROR', 'q parametresi zorunlu')
  const items = filterEvents(parseQuery(req.query))
  const { data, meta } = paginate(items, req.query.page, req.query.limit)
  okPaged(res, data, meta)
})

// 14) Arama önerileri
router.get('/suggestions', (req, res) => {
  const q = str(req.query.q)
  if (!q || q.length < 2) return fail(res, 400, 'VALIDATION_ERROR', 'q en az 2 karakter olmalı')
  const nq = norm(q)
  const out: SearchSuggestion[] = []
  loadJson<Event[]>('events').filter((e) => norm(e.title).includes(nq)).slice(0, 5)
    .forEach((e) => out.push({ type: 'event', label: e.title, linkTo: `/event/${e.id}` }))
  loadJson<Artist[]>('artists').filter((a) => norm(a.name).includes(nq)).slice(0, 3)
    .forEach((a) => out.push({ type: 'artist', label: a.name, linkTo: `/search?q=${encodeURIComponent(a.name)}` }))
  loadJson<Venue[]>('venues').filter((v) => norm(v.name).includes(nq)).slice(0, 2)
    .forEach((v) => out.push({ type: 'venue', label: v.name, linkTo: `/venue/${v.slug}` }))
  loadJson<Category[]>('categories').filter((c) => norm(c.name).includes(nq)).slice(0, 2)
    .forEach((c) => out.push({ type: 'category', label: c.name, linkTo: `/category/${c.slug}` }))
  ok(res, out)
})

export default router
