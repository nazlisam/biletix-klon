import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import AccountSidebar from '~/components/organisms/AccountSidebar.vue'
import AddressModal from '~/components/organisms/AddressModal.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import AppHeader from '~/components/organisms/AppHeader.vue'
import CheckoutSummary from '~/components/organisms/CheckoutSummary.vue'
import EventGrid from '~/components/organisms/EventGrid.vue'
import EventHero from '~/components/organisms/EventHero.vue'
import FilterDrawer from '~/components/organisms/FilterDrawer.vue'
import FilterSidebar from '~/components/organisms/FilterSidebar.vue'
import HeroCarousel from '~/components/organisms/HeroCarousel.vue'
import LoginModal from '~/components/organisms/LoginModal.vue'
import MiniCartDrawer from '~/components/organisms/MiniCartDrawer.vue'
import MobileMenuDrawer from '~/components/organisms/MobileMenuDrawer.vue'
import QuickPreviewModal from '~/components/organisms/QuickPreviewModal.vue'
import ReviewList from '~/components/organisms/ReviewList.vue'
import SeatMap from '~/components/organisms/SeatMap.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useCatalogStore } from '~/stores/catalog'
import { useUiStore } from '~/stores/ui'
import type { Banner, Event, EventListItem, Review, Seat } from '~/types'
import { NuxtLink, fetchMock, freshPinia, navigateTo, router, sampleUser, testRoute } from './helpers'

// Firestore'a dokunan composable'lar taklit edilir
const addMock = vi.fn()
const reviewMocks = { reviews: ref<Review[]>([]), loading: ref(false), fetchForEvent: vi.fn(), fetchMine: vi.fn(), add: vi.fn(), remove: vi.fn() }
vi.mock('~/composables/useAddresses', () => ({ useAddresses: () => ({ add: addMock, update: vi.fn() }) }))
vi.mock('~/composables/useReviews', () => ({ useReviews: () => reviewMocks }))

let pinia: ReturnType<typeof freshPinia>
const opts = () => ({ global: { plugins: [pinia], components: { NuxtLink } } })
beforeEach(() => { pinia = freshPinia(); reviewMocks.reviews.value = []; addMock.mockReset() })

const ev = (n: number, over: Partial<EventListItem> = {}): EventListItem => ({
  id: `evt-${n}`, slug: `e${n}`, title: `Etkinlik ${n}`, imageUrl: 'x.jpg', city: 'Bursa', minPrice: 100 * n,
  status: 'on_sale', categoryId: 'cat-01', venueId: 'ven-01', nextSessionAt: '2027-03-01T17:00:00.000Z', ...over
})
const fullEvent: Event = {
  id: 'evt-9', slug: 'e9', title: 'Büyük Konser', categoryId: 'cat-01', venueId: 'ven-01', artistIds: [], city: 'İzmir', imageUrl: 'x.jpg',
  gallery: [], description: 'Harika bir gece', minPrice: 450, status: 'on_sale', ageLimit: 12, rating: 4.4, reviewCount: 20,
  sessions: [{ id: 's1', startsAt: '2027-03-01T17:00:00.000Z', ticketCategories: [] }], tags: ['muzik']
}

describe('AppHeader', () => {
  it('çıkış yapılmışken giriş butonu modalı açar', async () => {
    const w = mount(AppHeader, opts())
    const loginBtn = w.findAll('button').find((b) => /giriş/i.test(b.text()))
    expect(loginBtn).toBeDefined()
    await loginBtn!.trigger('click')
    expect(useUiStore().modal).toBe('login')
  })
  it('sepet rozeti bilet sayısını gösterir, giriş yapınca kullanıcı adı çıkar', async () => {
    useCartStore().addItem({ eventId: 'e', sessionId: 's', ticketCategoryId: 't', title: 'x', imageUrl: 'x', unitPrice: 10, quantity: 3 })
    useAuthStore().user = sampleUser
    const w = mount(AppHeader, opts())
    expect(w.find('[aria-label="Sepet, 3 bilet"]').exists()).toBe(true)
    expect(w.text()).toContain('Elif Yalın')
  })
  it('üst menüde kategori bağlantısı gösterir', () => {
    useCatalogStore().categories = [{ id: 'c1', slug: 'muzik', name: 'Müzik', icon: 'music', eventCount: 10 }]
    expect(mount(AppHeader, opts()).find('a[href="/category/muzik"]').text()).toBe('Müzik')
  })
  it('arama gönderilince /search sayfasına gider', async () => {
    const w = mount(AppHeader, opts())
    await w.find('input').setValue('rock')
    await w.find('form[role="search"]').trigger('submit')
    expect(navigateTo).toHaveBeenCalledWith({ path: '/search', query: { q: 'rock' } })
  })
})

describe('AppFooter', () => {
  it('yasal bağlantıları içerir', () => {
    const w = mount(AppFooter, opts())
    for (const href of ['/privacy', '/returns', '/terms', '/about', '/faq', '/contact']) expect(w.find(`a[href="${href}"]`).exists()).toBe(true)
  })
})

describe('HeroCarousel', () => {
  const banners: Banner[] = [1, 2, 3].map((n) => ({ id: `b${n}`, title: `Banner ${n}`, imageUrl: 'x.jpg', linkTo: `/c/${n}`, order: n }))
  it('ileri/geri ve nokta ile gezinir', async () => {
    const w = mount(HeroCarousel, { ...opts(), props: { banners } })
    expect(w.findAll('.hero__dot')).toHaveLength(3)
    await w.find('[aria-label="Sonraki"]').trigger('click')
    expect(w.find('.hero__track').attributes('style')).toContain('-100%')
    await w.find('[aria-label="Önceki"]').trigger('click')
    await w.find('[aria-label="Önceki"]').trigger('click')
    expect(w.find('.hero__track').attributes('style')).toContain('-200%')
  })
  it('otomatik oynatır ve üzerine gelince durur', async () => {
    vi.useFakeTimers()
    const w = mount(HeroCarousel, { ...opts(), props: { banners, interval: 1000 } })
    vi.advanceTimersByTime(1000); await nextTick()
    expect(w.find('.hero__track').attributes('style')).toContain('-100%')
    await w.find('.hero').trigger('mouseenter')
    vi.advanceTimersByTime(3000); await nextTick()
    expect(w.find('.hero__track').attributes('style')).toContain('-100%')
    w.unmount(); vi.useRealTimers()
  })
  it('afiş yoksa hiçbir şey çizmez', () => {
    expect(mount(HeroCarousel, { ...opts(), props: { banners: [] } }).find('section').exists()).toBe(false)
  })
})

describe('EventGrid', () => {
  it('yükleniyorsa iskelet, hata varsa ErrorState, boşsa EmptyState gösterir', async () => {
    expect(mount(EventGrid, { ...opts(), props: { events: [], loading: true, skeletonCount: 3 } }).findAll('.grid__skeleton')).toHaveLength(3)
    const err = mount(EventGrid, { ...opts(), props: { events: [], error: true } })
    await err.find('button').trigger('click')
    expect(err.emitted('retry')).toHaveLength(1)
    expect(mount(EventGrid, { ...opts(), props: { events: [] } }).text()).toContain('Etkinlik bulunamadı')
  })
  it('kartları listeler; giriş yokken favori giriş modalını açar', async () => {
    const w = mount(EventGrid, { ...opts(), props: { events: [ev(1), ev(2)] } })
    expect(w.findAll('article')).toHaveLength(2)
    await w.find('.card__fav').trigger('click')
    await flushPromises()
    expect(useUiStore().modal).toBe('login')
  })
  it('hızlı bak önizleme modalını eventId ile açar', async () => {
    const w = mount(EventGrid, { ...opts(), props: { events: [ev(1)] } })
    await w.find('.card__quick').trigger('click')
    expect(useUiStore().modal).toBe('quick-preview')
    expect(useUiStore().modalPayload).toEqual({ eventId: 'evt-1' })
  })
})

describe('FilterSidebar', () => {
  beforeEach(() => { useCatalogStore().categories = [{ id: 'c1', slug: 'muzik', name: 'Müzik', icon: 'music', eventCount: 1 }]; useCatalogStore().cities = ['Ankara', 'Bursa'] })
  it('şehir seçince URL sorgusunu günceller', async () => {
    const w = mount(FilterSidebar, opts())
    await w.findAll('input[type="checkbox"]')[1].setValue(true)
    expect(router.replace).toHaveBeenCalledWith({ query: { city: 'Bursa' } })
  })
  it('aktif filtreleri etiket olarak gösterir ve tek tek kaldırır', async () => {
    testRoute.query = { city: 'Bursa', category: 'muzik' }
    const w = mount(FilterSidebar, opts())
    expect(w.text()).toContain('Müzik')
    expect(w.text()).toContain('Filtreleri temizle (2)')
    await w.findAll('.tag__remove')[1].trigger('click')
    expect(router.replace).toHaveBeenCalledWith({ query: { category: 'muzik' } })
    expect(w.text()).toContain('Filtreleri temizle (1)')
  })
  it('kategori sayfasında mevcut kategori işaretli gelir', () => {
    useCatalogStore().categories = [{ id: 'cat-01', slug: 'muzik', name: 'Müzik', icon: 'music', eventCount: 1 }]
    const w = mount(FilterSidebar, { ...opts(), props: { currentCategory: 'muzik' } })
    expect(w.text()).toContain('Müzik')
  })
})

describe('FilterDrawer / MobileMenuDrawer', () => {
  it('çekmece yalnızca ui.drawer eşleşince açılır', async () => {
    const f = mount(FilterDrawer, opts())
    expect(f.find('[role="dialog"]').exists()).toBe(false)
    useUiStore().openDrawer('filter')
    await nextTick()
    expect(f.find('[role="dialog"]').exists()).toBe(true)
    await f.find('footer button').trigger('click')
    expect(useUiStore().drawer).toBeNull()
  })
  it('mobil menü kategorileri ve giriş seçeneklerini sunar', async () => {
    useCatalogStore().categories = [{ id: 'c1', slug: 'muzik', name: 'Müzik', icon: 'music', eventCount: 1 }]
    useUiStore().openDrawer('mobile-menu')
    const w = mount(MobileMenuDrawer, opts())
    expect(w.find('a[href="/category/muzik"]').exists()).toBe(true)
    await w.findAll('button').find((b) => b.text() === 'Giriş yap')!.trigger('click')
    expect(useUiStore().drawer).toBeNull()
    expect(useUiStore().modal).toBe('login')
  })
})

describe('MiniCartDrawer / CheckoutSummary', () => {
  const add = () => useCartStore().addItem({ eventId: 'e', sessionId: 's', ticketCategoryId: 't', title: 'Konser', imageUrl: 'x', unitPrice: 200, quantity: 2 })
  it('boş sepette boş durum gösterir', () => {
    useUiStore().openDrawer('mini-cart')
    expect(mount(MiniCartDrawer, opts()).text()).toContain('Sepetiniz boş')
  })
  it('ürünleri, toplamı ve bilet tutma süresini gösterir; adet günceller', async () => {
    add(); useUiStore().openDrawer('mini-cart')
    const w = mount(MiniCartDrawer, opts())
    expect(w.text()).toContain('Konser')
    expect(w.text()).toMatch(/400/)
    expect(w.find('.drawer__timer').exists()).toBe(true)
    await w.find('[aria-label="Artır"]').trigger('click')
    expect(useCartStore().totalQuantity).toBe(3)
    await w.find('[aria-label="Sepetten çıkar"]').trigger('click')
    expect(useCartStore().isEmpty).toBe(true)
  })
  it('özet toplamı hizmet bedeliyle hesaplar; düzenlenemezken kontroller gizli', () => {
    add()
    const w = mount(CheckoutSummary, opts())
    expect(w.text()).toMatch(/440/)
    expect(w.find('[aria-label="Sepetten çıkar"]').exists()).toBe(false)
    expect(mount(CheckoutSummary, { ...opts(), props: { editable: true } }).find('[aria-label="Sepetten çıkar"]').exists()).toBe(true)
  })
})

describe('LoginModal', () => {
  it('boş gönderimde doğrulama hataları gösterir ve giriş yapmaz', async () => {
    const auth = useAuthStore(); auth.login = vi.fn()
    useUiStore().openModal('login')
    const w = mount(LoginModal, opts())
    await w.find('form').trigger('submit')
    expect(w.findAll('[role="alert"]').length).toBeGreaterThanOrEqual(2)
    expect(auth.login).not.toHaveBeenCalled()
  })
  it('geçerli bilgiyle giriş yapar ve modalı kapatır', async () => {
    const auth = useAuthStore(); auth.login = vi.fn().mockResolvedValue(undefined)
    useUiStore().openModal('login')
    const w = mount(LoginModal, opts())
    const [mail, pass] = w.findAll('input')
    await mail.setValue('a@b.co'); await pass.setValue('123456')
    await w.find('form').trigger('submit'); await flushPromises()
    expect(auth.login).toHaveBeenCalledWith({ email: 'a@b.co', password: '123456' })
    expect(useUiStore().modal).toBeNull()
  })
  it('sunucu hatasını gösterir', async () => {
    const auth = useAuthStore(); auth.login = vi.fn().mockRejectedValue(new Error('E-posta veya şifre hatalı'))
    useUiStore().openModal('login')
    const w = mount(LoginModal, opts())
    const [mail, pass] = w.findAll('input')
    await mail.setValue('a@b.co'); await pass.setValue('123456')
    await w.find('form').trigger('submit'); await flushPromises()
    expect(w.text()).toContain('E-posta veya şifre hatalı')
  })
})

describe('AddressModal', () => {
  const mountModal = (props: Record<string, unknown> = {}) =>
    mount(AddressModal, {
      ...opts(),
      props: { open: true, ...props },
      global: {
        ...opts().global,
        stubs: { Teleport: true },
      },
    })

  it('zorunlu alanlar boşken kaydetmez ve uyarı gösterir', async () => {
    const w = mountModal()
    await w.find('form').trigger('submit')
    expect(w.emitted('save')).toBeUndefined()
    expect(w.find('[role="alert"]').exists()).toBe(true)
  })

  describe('AddressModal', () => {
  // ... mountModal ...

  it('zorunlu alanlar boşken kaydetmez ve uyarı gösterir', async () => {
    // dokunma
  })

  // >>> BURADAKİ ESKİ "geçerli formu kaydeder, save ve close yayar" BLOĞUNU SİL, YERİNE BUNU KOY <<<
  it('geçerli formu kaydeder, save ve close yayar', async () => {
    const w = mountModal()
    const selects = w.findAll('select')
    const citySelect = selects.find((s) => s.text().includes('Bursa')) ?? selects[1]
    await citySelect.setValue('Bursa')
    await citySelect.trigger('change')
    await nextTick()

    const refreshedSelects = w.findAll('select')
    const districtSelect = refreshedSelects.find((s) => s.text().includes('Nilüfer')) ?? refreshedSelects[2]
    await districtSelect.setValue('Nilüfer')
    await districtSelect.trigger('change')

    await w.find('textarea').setValue('Atatürk Cd. No:5 Daire:3')
    await w.find('input[type="text"]').setValue('Ev')
    await nextTick()

    await w.find('form').trigger('submit')
    await flushPromises()

    const alertText = w.find('[role="alert"]').exists() ? w.find('[role="alert"]').text() : ''
    expect(alertText, `Form hatası: ${alertText}`).toBe('')
    expect(w.emitted('save')).toEqual([
      [
        {
          type: 'shipping',
          country: 'Türkiye',
          city: 'Bursa',
          district: 'Nilüfer',
          address: 'Atatürk Cd. No:5 Daire:3',
          title: 'Ev',
          copyToBilling: false,
        },
      ],
    ])
    expect(w.emitted('close')).toHaveLength(1)
  })
  // >>> BİTİŞ <<<

  it('özel modalTitle propunu başlıkta gösterir', () => {
    // dokunma
  })
})

  it('özel modalTitle propunu başlıkta gösterir', () => {
    const w = mountModal({ modalTitle: 'Adresi Düzenle' })
    expect(w.text()).toContain('Adresi Düzenle')
  })
})

describe('QuickPreviewModal', () => {
  it('açılınca etkinliği yükleyip gösterir', async () => {
    fetchMock.mockResolvedValue({ success: true, data: fullEvent })
    const w = mount(QuickPreviewModal, opts())
    useUiStore().openModal('quick-preview', { eventId: 'evt-9' })
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/events/evt-9')
    expect(w.text()).toContain('Büyük Konser')
    expect(w.find('a[href="/event/evt-9"]').exists()).toBe(true)
  })
  it('yükleme hatasında ErrorState gösterir', async () => {
    fetchMock.mockRejectedValue(new Error('x'))
    const w = mount(QuickPreviewModal, opts())
    useUiStore().openModal('quick-preview', { eventId: 'evt-9' })
    await flushPromises()
    expect(w.find('[role="alert"]').exists()).toBe(true)
  })
})

describe('EventHero', () => {
  it('başlık, yaş sınırı, fiyat ve eylem slotunu gösterir', () => {
    const w = mount(EventHero, { ...opts(), props: { event: fullEvent, venueName: 'Aurora' }, slots: { actions: '<button>Bilet al</button>' } })
    expect(w.find('h1').text()).toBe('Büyük Konser')
    expect(w.text()).toContain('12+')
    expect(w.text()).toContain('Aurora, İzmir')
    expect(w.text()).toContain('Bilet al')
  })
  it('tükenmiş etkinlikte fiyat yerine rozet', () => {
    const w = mount(EventHero, { ...opts(), props: { event: { ...fullEvent, status: 'sold_out' } } })
    expect(w.text()).toContain('Tükendi')
    expect(w.text()).not.toContain('Başlangıç fiyatı')
  })
})

describe('SeatMap', () => {
  const seats: Seat[] = [
    { id: 'a1', section: 'A', row: '1', number: 1, status: 'available', ticketCategoryId: 't' },
    { id: 'a2', section: 'A', row: '1', number: 2, status: 'taken', ticketCategoryId: 't' },
    { id: 'b1', section: 'B', row: '1', number: 1, status: 'selected', ticketCategoryId: 't' }
  ]
  it('blokları gruplar, dolu koltuğu devre dışı bırakır, erişilebilir etiket verir', () => {
    const w = mount(SeatMap, { props: { seats } })
    expect(w.findAll('.map__section')).toHaveLength(2)
    const taken = w.find('[aria-label="Blok A, sıra 1, koltuk 2, dolu"]')
    expect(taken.attributes('aria-disabled')).toBe('true')
    expect(w.find('[aria-label="Blok B, sıra 1, koltuk 1, seçili"]').attributes('aria-pressed')).toBe('true')
  })
  it('boş koltuğa tıklayınca toggle yayar', async () => {
    const w = mount(SeatMap, { props: { seats } })
    await w.find('[aria-label="Blok A, sıra 1, koltuk 1, boş"]').trigger('click')
    expect(w.emitted('toggle')?.[0]).toEqual(['a1'])
  })
})

describe('AccountSidebar', () => {
  it('kullanıcıyı ve menü bağlantılarını gösterir', async () => {
    useAuthStore().user = sampleUser
    const w = mount(AccountSidebar, opts())
    expect(w.text()).toContain('Elif Yalın')
    expect(w.text()).toContain('Kişisel Bilgilerim')
    expect(w.text()).toContain('Adreslerim')

    const ticketsBtn = w.findAll('button').find((b) => b.text().includes('Biletlerim'))
    expect(ticketsBtn).toBeDefined()
    await ticketsBtn!.trigger('click')
    await nextTick()

    const hrefs = w.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain('/account?tab=orders')
  })
})

describe('ReviewList', () => {
  it('etkinlik kipinde yorumları yükler; girişsizse giriş butonu gösterir', async () => {
    const w = mount(ReviewList, { ...opts(), props: { eventId: 'evt-9' } })
    expect(reviewMocks.fetchForEvent).toHaveBeenCalledWith('evt-9')
    await w.findAll('button').find((b) => b.text().includes('giriş yapın'))!.trigger('click')
    expect(useUiStore().modal).toBe('login')
  })
  it('puan ve kısa yorum olmadan göndermez', async () => {
    useAuthStore().user = sampleUser
    const w = mount(ReviewList, { ...opts(), props: { eventId: 'evt-9' } })
    await w.find('form').trigger('submit')
    expect(w.text()).toContain('Lütfen puan verin')
    await w.findAll('.rating__btn')[3].trigger('click')
    await w.find('textarea').setValue('kısa')
    await w.find('form').trigger('submit')
    expect(w.text()).toContain('en az 10 karakter')
    expect(reviewMocks.add).not.toHaveBeenCalled()
  })
  it('geçerli yorumu ekler', async () => {
    useAuthStore().user = sampleUser
    reviewMocks.add.mockResolvedValue(undefined)
    const w = mount(ReviewList, { ...opts(), props: { eventId: 'evt-9' } })
    await w.findAll('.rating__btn')[4].trigger('click')
    await w.find('textarea').setValue('Muhteşem bir konserdi, tekrar giderim')
    await w.find('form').trigger('submit'); await flushPromises()
    expect(reviewMocks.add).toHaveBeenCalledWith('evt-9', 5, 'Muhteşem bir konserdi, tekrar giderim')
  })
  it('mine kipinde kullanıcının yorumlarını çeker, form göstermez', () => {
    const w = mount(ReviewList, { ...opts(), props: { mine: true } })
    expect(reviewMocks.fetchMine).toHaveBeenCalled()
    expect(w.find('form').exists()).toBe(false)
  })
})

describe('ToastContainer', () => {
  it('toast listesini gösterir ve kapatılabilir', async () => {
    const ui = useUiStore()
    const w = mount(ToastContainer, opts())
    ui.pushToast('success', 'Kaydedildi', 0)
    await nextTick()
    expect(w.text()).toContain('Kaydedildi')
    await w.find('button').trigger('click')
    expect(ui.toasts).toHaveLength(0)
  })
})