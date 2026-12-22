import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import CartItemRow from '~/components/molecules/CartItem.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import EventCard from '~/components/molecules/EventCard.vue'
import EventMeta from '~/components/molecules/EventMeta.vue'
import FavoriteButton from '~/components/molecules/FavoriteButton.vue'
import FormField from '~/components/molecules/FormField.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import PriceRange from '~/components/molecules/PriceRange.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import ReviewItem from '~/components/molecules/ReviewItem.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import SortSelect from '~/components/molecules/SortSelect.vue'
import StepIndicator from '~/components/molecules/StepIndicator.vue'
import TicketCategoryRow from '~/components/molecules/TicketCategoryRow.vue'
import ToastItem from '~/components/molecules/ToastItem.vue'
import { formatDateTime } from '~/utils/format'
import type { CartItem, EventListItem, Review, SearchSuggestion, TicketCategory, ToastMessage } from '~/types'

// NuxtLink yerine basit <a> (Nuxt dışında test)
const NuxtLink = { props: ['to'], template: '<a :href="to"><slot /></a>' }
const global = { components: { NuxtLink } }

const event: EventListItem = {
  id: 'evt-001', slug: 'x', title: 'Elif Yalın Konseri', imageUrl: 'x.jpg', city: 'Bursa', minPrice: 350,
  status: 'on_sale', categoryId: 'cat-01', venueId: 'ven-01', nextSessionAt: '2027-02-10T17:30:00.000Z'
}

describe('formatDateTime', () => {
  it('İstanbul saat dilimine göre biçimlendirir (UTC+3)', () => {
    expect(formatDateTime('2027-02-10T17:30:00.000Z')).toContain('20:30')
    expect(formatDateTime('geçersiz')).toBe('')
  })
})

describe('FormField', () => {
  it('etiketi kontrole bağlar ve hatayı duyurur', () => {
    const w = mount(FormField, {
      props: { label: 'E-posta', error: 'Geçersiz', required: true },
      slots: { default: '<template #default="{ id, invalid }"><input :id="id" :aria-invalid="invalid" /></template>' }
    })
    const id = w.find('label').attributes('for')
    expect(w.find('input').attributes('id')).toBe(id)
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('[role="alert"]').text()).toContain('Geçersiz')
  })
})

describe('QuantitySelector', () => {
  it('sınırlar içinde artırır/azaltır', async () => {
    const w = mount(QuantitySelector, { props: { modelValue: 1, min: 1, max: 2, 'onUpdate:modelValue': (v: number) => w.setProps({ modelValue: v }) } })
    const [dec, inc] = w.findAll('button')
    expect(dec.attributes('disabled')).toBeDefined()
    await inc.trigger('click')
    expect(w.props('modelValue')).toBe(2)
    expect(w.findAll('button')[1].attributes('disabled')).toBeDefined()
  })
})

describe('Pagination', () => {
  it('tek sayfada görünmez', () => {
    expect(mount(Pagination, { props: { page: 1, totalPages: 1 } }).html()).toBe('<!--v-if-->')
  })
  it('üç nokta ile kısaltır ve sayfa değişimini yayar', async () => {
    const w = mount(Pagination, { props: { page: 5, totalPages: 20 } })
    expect(w.text()).toContain('…')
    expect(w.find('[aria-current="page"]').text()).toBe('5')
    await w.find('[aria-label="Sonraki sayfa"]').trigger('click')
    expect(w.emitted('change')?.[0]).toEqual([6])
  })
  it('ilk sayfada önceki devre dışı', () => {
    expect(mount(Pagination, { props: { page: 1, totalPages: 3 } }).find('[aria-label="Önceki sayfa"]').attributes('disabled')).toBeDefined()
  })
})

describe('PriceRange', () => {
  it('min > max iken uyarır ve uygulamayı kapatır', () => {
    const w = mount(PriceRange, { props: { min: 500, max: 100 } })
    expect(w.find('[role="alert"]').exists()).toBe(true)
    expect(w.findAll('button').at(-1)?.attributes('disabled')).toBeDefined()
  })
  it('geçerli aralıkta apply yayar', async () => {
    const w = mount(PriceRange, { props: { min: 100, max: 500 } })
    await w.findAll('button').at(-1)?.trigger('click')
    expect(w.emitted('apply')?.[0]).toEqual([{ min: 100, max: 500 }])
  })
})

describe('SortSelect / EventMeta / Breadcrumb', () => {
  it('SortSelect 4 varsayılan seçenek sunar', () => {
    expect(mount(SortSelect).findAll('option')).toHaveLength(4)
  })
  it('EventMeta tarih ve mekanı gösterir', () => {
    const t = mount(EventMeta, { props: { date: event.nextSessionAt, venue: 'Aurora', city: 'Bursa' } }).text()
    expect(t).toContain('20:30')
    expect(t).toContain('Aurora, Bursa')
  })
  it('Breadcrumb son öğeyi aria-current yapar', () => {
    const w = mount(Breadcrumb, { global, props: { items: [{ label: 'Ana sayfa', to: '/' }, { label: 'Müzik', to: '/category/muzik' }, { label: 'Konser' }] } })
    expect(w.findAll('a')).toHaveLength(2)
    expect(w.find('[aria-current="page"]').text()).toBe('Konser')
  })
})

describe('FavoriteButton', () => {
  it('durum etiketi ve toggle olayı', async () => {
    const w = mount(FavoriteButton, { props: { active: true } })
    expect(w.attributes('aria-label')).toBe('Favorilerden çıkar')
    expect(w.attributes('aria-pressed')).toBe('true')
    await w.trigger('click')
    expect(w.emitted('toggle')).toHaveLength(1)
  })
})

describe('EventCard', () => {
  it('başlık, bağlantı ve fiyatı gösterir', () => {
    const w = mount(EventCard, { global, props: { event } })
    expect(w.find('a').attributes('href')).toBe('/event/evt-001')
    expect(w.text()).toContain('Elif Yalın Konseri')
    expect(w.text()).toMatch(/350/)
  })
  it('tükendi rozeti gösterir, fiyatı gizler', () => {
    const w = mount(EventCard, { global, props: { event: { ...event, status: 'sold_out' } } })
    expect(w.text()).toContain('Tükendi')
    expect(w.text()).not.toContain('Başlangıç')
  })
  it('favori ve hızlı bak olaylarını yayar', async () => {
    const w = mount(EventCard, { global, props: { event } })
    await w.find('.card__fav').trigger('click')
    await w.find('.card__quick').trigger('click')
    expect(w.emitted('toggle-favorite')?.[0]).toEqual(['evt-001'])
    expect(w.emitted('quick-view')?.[0]).toEqual(['evt-001'])
  })
})

describe('TicketCategoryRow', () => {
  const cat: TicketCategory = { id: 'tc1', name: 'Kategori 1', price: 500, currency: 'TRY', available: 5 }
  it('az kaldıysa uyarı rozeti', () => {
    expect(mount(TicketCategoryRow, { props: { category: cat } }).text()).toContain('Son 5 bilet')
  })
  it('tükenmişse seçici devre dışı', () => {
    const w = mount(TicketCategoryRow, { props: { category: { ...cat, available: 0 } } })
    expect(w.text()).toContain('Tükendi')
    expect(w.findAll('button').every((b) => b.attributes('disabled') !== undefined)).toBe(true)
  })
})

describe('CartItem', () => {
  const item: CartItem = { id: 'i1', eventId: 'e', sessionId: 's', ticketCategoryId: 't', title: 'Konser', imageUrl: 'x.jpg', unitPrice: 200, quantity: 2 }
  it('satır toplamını gösterir ve kaldır/güncelle olaylarını yayar', async () => {
    const w = mount(CartItemRow, { props: { item } })
    expect(w.text()).toMatch(/400/)
    await w.find('[aria-label="Artır"]').trigger('click')
    expect(w.emitted('update-quantity')?.[0]).toEqual(['i1', 3])
    await w.find('[aria-label="Sepetten çıkar"]').trigger('click')
    expect(w.emitted('remove')?.[0]).toEqual(['i1'])
  })
  it('koltuklu üründe adet değiştirilemez', () => {
    const w = mount(CartItemRow, { props: { item: { ...item, seatIds: ['a', 'b'] } } })
    expect(w.find('[aria-label="Artır"]').exists()).toBe(false)
    expect(w.text()).toContain('2 koltuk seçildi')
  })
})

describe('StepIndicator', () => {
  it('geçerli adımı işaretler', () => {
    const steps = [{ key: 'address', label: 'Adres' }, { key: 'payment', label: 'Ödeme' }, { key: 'done', label: 'Onay' }]
    const w = mount(StepIndicator, { props: { steps, current: 'payment' } })
    expect(w.find('[aria-current="step"]').text()).toContain('Ödeme')
    expect(w.findAll('.step--done')).toHaveLength(1)
  })
})

describe('ReviewItem', () => {
  const review: Review = { id: 'r1', userId: 'u', userName: 'Mert Aksoy', eventId: 'e', rating: 4, comment: 'Harikaydı', createdAt: '2027-01-05T10:00:00.000Z' }
  it('yorumu gösterir; silme yalnızca yetkiliye', async () => {
    expect(mount(ReviewItem, { props: { review } }).find('button').exists()).toBe(false)
    const w = mount(ReviewItem, { props: { review, canDelete: true } })
    await w.find('button').trigger('click')
    expect(w.text()).toContain('Harikaydı')
    expect(w.emitted('delete')?.[0]).toEqual(['r1'])
  })
})

describe('EmptyState / ErrorState / ToastItem', () => {
  it('EmptyState eylem düğmesi gösterir', async () => {
    const w = mount(EmptyState, { global, props: { title: 'Sepetiniz boş', actionLabel: 'Etkinliklere göz at' } })
    await w.find('button').trigger('click')
    expect(w.emitted('action')).toHaveLength(1)
  })
  it('ErrorState retry yayar ve role=alert taşır', async () => {
    const w = mount(ErrorState)
    expect(w.attributes('role')).toBe('alert')
    await w.find('button').trigger('click')
    expect(w.emitted('retry')).toHaveLength(1)
  })
  it('ToastItem hata için role=alert, kapatınca id yayar', async () => {
    const toast: ToastMessage = { id: 't1', type: 'error', message: 'Hata', duration: 3000 }
    const w = mount(ToastItem, { props: { toast } })
    expect(w.attributes('role')).toBe('alert')
    await w.find('button').trigger('click')
    expect(w.emitted('close')?.[0]).toEqual(['t1'])
  })
})

describe('SearchBar', () => {
  const suggestions: SearchSuggestion[] = [
    { type: 'event', label: 'Elif Yalın Konseri', linkTo: '/event/evt-001' },
    { type: 'venue', label: 'Aurora Sahnesi', linkTo: '/venue/aurora-sahnesi' }
  ]
  it('odakta önerileri listeler, tıklayınca select yayar', async () => {
    const w = mount(SearchBar, { props: { modelValue: 'el', suggestions } })
    await w.find('input').trigger('focus')
    expect(w.findAll('[role="option"]')).toHaveLength(2)
    await w.findAll('[role="option"]')[1].trigger('mousedown')
    expect(w.emitted('select')?.[0]).toEqual([suggestions[1]])
  })
  it('klavye: ↓ ile seç, Enter ile onayla', async () => {
    const w = mount(SearchBar, { props: { modelValue: 'el', suggestions } })
    const input = w.find('input')
    await input.trigger('focus')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('select')?.[0]).toEqual([suggestions[0]])
  })
  it('boş sorguda submit yayılmaz, doluysa yayılır', async () => {
    const empty = mount(SearchBar, { props: { modelValue: '  ' } })
    await empty.find('form').trigger('submit')
    expect(empty.emitted('submit')).toBeUndefined()
    const filled = mount(SearchBar, { props: { modelValue: ' rock ' } })
    await filled.find('form').trigger('submit')
    expect(filled.emitted('submit')?.[0]).toEqual(['rock'])
  })
})
