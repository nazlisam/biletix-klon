import type { Category, Event, EventListItem, EventQuery } from '../../types/index'
import { loadJson } from './db'
import { norm, num, str } from './http'

export function toListItem(e: Event): EventListItem {
  const next = e.sessions.map((s) => s.startsAt).sort()[0] ?? ''
  return {
    id: e.id, slug: e.slug, title: e.title, imageUrl: e.imageUrl, city: e.city,
    minPrice: e.minPrice, status: e.status, categoryId: e.categoryId, venueId: e.venueId,
    nextSessionAt: next,
    venueLabel: e.venueLabel, hidePrice: e.hidePrice,
    lastSessionAt: e.sessions.map((s) => s.startsAt).sort().at(-1) ?? '',
    venueName: loadJson<{ id: string; name: string }[]>('venues').find((v) => v.id === e.venueId)?.name
  }
}

export function parseQuery(q: Record<string, unknown>): EventQuery {
  const sortRaw = str(q.sort)
  const sort = (['date', 'price_asc', 'price_desc', 'popular', 'featured', 'new'] as const).find((s) => s === sortRaw)
  return {
    q: str(q.q), category: str(q.category), city: str(q.city), venue: str(q.venue),
    dateFrom: str(q.dateFrom), dateTo: str(q.dateTo),
    minPrice: num(q.minPrice as string), maxPrice: num(q.maxPrice as string),
    sort: sort ?? 'date'
  }
}

export function filterEvents(query: EventQuery): EventListItem[] {
  const events = loadJson<Event[]>('events')
  const categories = loadJson<Category[]>('categories')
  // Virgülle birden çok kategori verilebilir: category=muzik,tiyatro
  const catIds = query.category
    ? query.category.split(',').map((v) => categories.find((c) => c.slug === v || c.id === v)?.id ?? '__none__')
    : undefined

  const filtered = events.filter((e) => {
    if (catIds && !catIds.includes(e.categoryId)) return false
    if (query.city && !query.city.split(',').some((c) => norm(c) === norm(e.city))) return false
    if (query.venue && !query.venue.split(',').includes(e.venueId)) return false
    if (query.minPrice !== undefined && e.minPrice < query.minPrice) return false
    if (query.maxPrice !== undefined && e.minPrice > query.maxPrice) return false
    const dates = e.sessions.map((s) => s.startsAt)
    if (query.dateFrom && !dates.some((d) => d >= query.dateFrom!)) return false
    if (query.dateTo && !dates.some((d) => d <= `${query.dateTo}T23:59:59`)) return false
    if (query.q) {
      const hay = norm(`${e.title} ${e.city} ${e.tags.join(' ')}`)
      if (!norm(query.q).split(/\s+/).every((w) => hay.includes(w))) return false
    }
    return true
  })

  let items = filtered.map((e) => ({ e, item: toListItem(e) }))
  switch (query.sort) {
    case 'price_asc': items.sort((a, b) => a.e.minPrice - b.e.minPrice); break
    case 'price_desc': items.sort((a, b) => b.e.minPrice - a.e.minPrice); break
    case 'popular': items.sort((a, b) => b.e.reviewCount - a.e.reviewCount); break
    // Ana sayfadaki sabit sıra; browseOrder olmayanlar popülerliğe göre sona eklenir
    case 'featured': items.sort((a, b) => (a.e.browseOrder ?? 999) - (b.e.browseOrder ?? 999) || b.e.reviewCount - a.e.reviewCount); break
    // "Yeni Satışta": yalnızca newOrder verilmiş etkinlikler, o sırayla
    case 'new': items = items.filter((x) => x.e.newOrder !== undefined).sort((a, b) => a.e.newOrder! - b.e.newOrder!); break
    default: items.sort((a, b) => a.item.nextSessionAt.localeCompare(b.item.nextSessionAt))
  }
  return items.map((x) => x.item)
}
