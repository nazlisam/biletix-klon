// types/index.ts — Merkezi tip tanımları (Biletix klonu)

/* ---------- Genel API tipleri ---------- */
export interface ApiResponse<T> {
  success: true
  data: T
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  success: true
  data: T[]
  meta: PaginationMeta
}

export interface ApiError {
  success: false
  error: {
    code: 'NOT_FOUND' | 'BAD_REQUEST' | 'VALIDATION_ERROR' | 'INTERNAL_ERROR'
    message: string
  }
}

/* ---------- Katalog ---------- */
export type EventStatus = 'on_sale' | 'sold_out' | 'cancelled' | 'coming_soon'

export interface Category {
  id: string
  slug: string
  name: string
  icon: string
  eventCount: number
}

export interface Venue {
  id: string
  slug: string
  name: string
  city: string
  address: string
  capacity: number
  imageUrl: string
  description: string
}

export interface Artist {
  id: string
  slug: string
  name: string
  imageUrl: string
  bio: string
}

export interface TicketCategory {
  id: string
  name: string // örn. "Kategori 1", "Ayakta", "VIP"
  price: number
  currency: 'TRY'
  available: number
}

export interface EventSession {
  id: string
  startsAt: string // ISO 8601
  doorsOpenAt?: string
  ticketCategories: TicketCategory[]
}

export interface Event {
  id: string
  slug: string
  title: string
  categoryId: string
  venueId: string
  artistIds: string[]
  city: string
  imageUrl: string
  gallery: string[]
  description: string
  minPrice: number
  status: EventStatus
  ageLimit?: number
  rating: number
  reviewCount: number
  sessions: EventSession[]
  tags: string[]
  venueLabel?: string
  hidePrice?: boolean
  browseOrder?: number
  newOrder?: number
}

export interface EventListItem
  extends Pick<
    Event,
    'id' | 'slug' | 'title' | 'imageUrl' | 'city' | 'minPrice' | 'status' | 'categoryId' | 'venueId'
  > {
  nextSessionAt: string
  lastSessionAt?: string
  venueName?: string
  venueLabel?: string
  hidePrice?: boolean
}

export interface FacetOption {
  value: string
  label: string
  count?: number
}

export interface Campaign {
  id: string
  slug: string
  title: string
  description: string
  imageUrl: string
  discountLabel: string
  eventIds: string[]
  validUntil: string
}

export interface Banner {
  id: string
  title: string
  imageUrl: string
  linkTo: string
  order: number
}

export interface SearchSuggestion {
  type: 'event' | 'artist' | 'venue' | 'category'
  label: string
  linkTo: string
}

/* ---------- Koltuk ---------- */
export type SeatStatus = 'available' | 'taken' | 'selected'

export interface Seat {
  id: string
  section: string
  row: string
  number: number
  status: SeatStatus
  ticketCategoryId: string
}

/* ---------- Sepet ve sipariş ---------- */
export interface CartItem {
  id: string
  eventId: string
  sessionId: string
  ticketCategoryId: string
  title: string
  imageUrl: string
  unitPrice: number
  quantity: number
  seatIds?: string[]
}

export interface Cart {
  userId: string | null
  items: CartItem[]
  expiresAt: string | null // bilet tutma süresi
  updatedAt: string
}

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'refunded'

export interface Order {
  id: string
  pnr?: string
  userId: string
  items: CartItem[]
  addressId?: string
  subtotal: number
  serviceFee: number
  total: number
  status: OrderStatus
  paymentMethod: 'card'
  createdAt: string
}

/* ---------- Kullanıcı ---------- */
export interface User {
  uid: string
  email: string
  displayName: string
  phone?: string
  createdAt: string
}

export interface Address {
  id: string
  userId: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode?: string
}

export interface Review {
  id: string
  userId: string
  userName: string
  eventId: string
  rating: 1 | 2 | 3 | 4 | 5
  comment: string
  createdAt: string
}

export interface FavoriteItem {
  userId: string
  eventId: string
  addedAt: string
}

/* ---------- Form ve arayüz ---------- */
export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm extends LoginForm {
  displayName: string
  passwordConfirm: string
  acceptTerms: boolean
}

export interface PaymentForm {
  cardHolder: string
  cardNumber: string
  expiry: string
  cvc: string
}

export type ModalName = 'login' | 'address' | 'quick-preview' | null
export type DrawerName = 'mini-cart' | 'mobile-menu' | 'filter' | null

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info'
  message: string
  duration: number
}

export interface EventQuery {
  q?: string
  category?: string
  city?: string
  venue?: string
  dateFrom?: string
  dateTo?: string
  minPrice?: number
  maxPrice?: number
  sort?: 'date' | 'price_asc' | 'price_desc' | 'popular' | 'featured' | 'new'
  page?: number
  limit?: number
}

/* ---------- Atom bileşen tipleri ---------- */
export type IconName =
  | 'search' | 'cart' | 'heart' | 'heart-filled' | 'user' | 'menu' | 'close'
  | 'chevron-down' | 'chevron-left' | 'chevron-right' | 'star' | 'calendar'
  | 'map-pin' | 'check' | 'alert' | 'info' | 'ticket' | 'trash' | 'plus'
  | 'minus' | 'filter' | 'music' | 'mic' | 'trophy' | 'tag'
