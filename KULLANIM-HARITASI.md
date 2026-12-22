# Kullanım haritası (npm run harita)

## Atomlar

| Ad | Kullanıldığı dosyalar |
|---|---|
| BaseAvatar | components/molecules/ReviewItem.vue<br>components/organisms/AccountSidebar.vue<br>components/organisms/AppHeader.vue<br>components/organisms/MobileMenuDrawer.vue |
| BaseBadge | components/molecules/EventCard.vue<br>components/molecules/SearchBar.vue<br>components/molecules/TicketCategoryRow.vue<br>components/organisms/AppHeader.vue<br>components/organisms/EventHero.vue |
| BaseButton | pages/account/addresses.vue<br>pages/account/index.vue<br>pages/cart.vue<br>pages/category/[slug].vue<br>pages/checkout/delivery.vue<br>pages/checkout/index.vue<br>pages/checkout/payment.vue<br>pages/checkout/success.vue<br>pages/event/[id]/index.vue<br>pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue<br>pages/search/index.vue<br>pages/seat-selection/[id].vue<br>components/molecules/CartItem.vue<br>components/molecules/EmptyState.vue<br>components/molecules/ErrorState.vue<br>components/molecules/EventCard.vue<br>components/molecules/FavoriteButton.vue<br>components/molecules/Pagination.vue<br>components/molecules/PriceRange.vue<br>components/molecules/QuantitySelector.vue<br>components/molecules/ReviewItem.vue<br>components/molecules/SearchBar.vue<br>components/molecules/ToastItem.vue<br>components/organisms/AccountSidebar.vue<br>components/organisms/AddressModal.vue<br>components/organisms/AppHeader.vue<br>components/organisms/DiscoverBar.vue<br>components/organisms/FilterDrawer.vue<br>components/organisms/FilterSidebar.vue<br>components/organisms/HeroCarousel.vue<br>components/organisms/LoginModal.vue<br>components/organisms/MiniCartDrawer.vue<br>components/organisms/MobileMenuDrawer.vue<br>components/organisms/QuickPreviewModal.vue<br>components/organisms/ReviewList.vue |
| BaseCheckbox | pages/register.vue |
| BaseDivider | components/organisms/CheckoutSummary.vue<br>components/organisms/MobileMenuDrawer.vue |
| BaseIcon | pages/category/[slug].vue<br>components/molecules/Breadcrumb.vue<br>components/molecules/CartItem.vue<br>components/molecules/EmptyState.vue<br>components/molecules/ErrorState.vue<br>components/molecules/EventMeta.vue<br>components/molecules/FavoriteButton.vue<br>components/molecules/FormField.vue<br>components/molecules/Pagination.vue<br>components/molecules/QuantitySelector.vue<br>components/molecules/SearchBar.vue<br>components/molecules/StepIndicator.vue<br>components/molecules/ToastItem.vue<br>components/organisms/AccountSidebar.vue<br>components/organisms/AddressModal.vue<br>components/organisms/AppHeader.vue<br>components/organisms/FilterDrawer.vue<br>components/organisms/HeroCarousel.vue<br>components/organisms/LoginModal.vue<br>components/organisms/MiniCartDrawer.vue<br>components/organisms/MobileMenuDrawer.vue<br>components/organisms/QuickPreviewModal.vue |
| BaseImage | components/molecules/CartItem.vue<br>components/molecules/EventCard.vue<br>components/organisms/BrowseList.vue<br>components/organisms/EventHero.vue<br>components/organisms/HeroCarousel.vue<br>components/organisms/MegaMenu.vue<br>components/organisms/QuickPreviewModal.vue |
| BaseInput | pages/checkout/payment.vue<br>pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue<br>components/molecules/PriceRange.vue<br>components/molecules/SearchBar.vue<br>components/organisms/AddressModal.vue<br>components/organisms/FilterSidebar.vue<br>components/organisms/LoginModal.vue |
| BaseLogo | layouts/auth.vue<br>layouts/checkout.vue<br>components/organisms/AppFooter.vue<br>components/organisms/AppHeader.vue |
| BaseOverlay | components/organisms/AddressModal.vue<br>components/organisms/FilterDrawer.vue<br>components/organisms/LoginModal.vue<br>components/organisms/MiniCartDrawer.vue<br>components/organisms/MobileMenuDrawer.vue<br>components/organisms/QuickPreviewModal.vue |
| BasePrice | pages/account/orders/[id].vue<br>pages/account/orders/index.vue<br>pages/seat-selection/[id].vue<br>components/molecules/CartItem.vue<br>components/molecules/EventCard.vue<br>components/molecules/TicketCategoryRow.vue<br>components/organisms/BrowseList.vue<br>components/organisms/CheckoutSummary.vue<br>components/organisms/EventHero.vue<br>components/organisms/MiniCartDrawer.vue<br>components/organisms/QuickPreviewModal.vue |
| BaseRadio | pages/checkout/delivery.vue<br>pages/checkout/index.vue |
| BaseRating | components/molecules/ReviewItem.vue<br>components/organisms/EventHero.vue<br>components/organisms/QuickPreviewModal.vue<br>components/organisms/ReviewList.vue |
| BaseSelect | components/molecules/SortSelect.vue<br>components/organisms/AddressModal.vue<br>components/organisms/DiscoverBar.vue<br>components/organisms/FilterSidebar.vue |
| BaseSkeleton | components/organisms/EventGrid.vue<br>components/organisms/QuickPreviewModal.vue<br>components/organisms/ReviewList.vue |
| BaseSpinner | pages/account/addresses.vue<br>pages/account/orders/[id].vue<br>pages/account/orders/index.vue<br>pages/campaigns/index.vue<br>pages/checkout/index.vue<br>pages/seat-selection/[id].vue |
| BaseTag | components/organisms/EventHero.vue<br>components/organisms/FilterSidebar.vue |
| BaseTextarea | components/organisms/ReviewList.vue |

## Moleküller

| Ad | Kullanıldığı dosyalar |
|---|---|
| Breadcrumb | pages/category/[slug].vue |
| CartItem | stores/cart.ts |
| EmptyState | pages/account/addresses.vue<br>pages/account/orders/[id].vue<br>pages/account/orders/index.vue<br>pages/campaigns/index.vue<br>pages/cart.vue<br>pages/checkout/index.vue<br>components/organisms/EventGrid.vue<br>components/organisms/MiniCartDrawer.vue<br>components/organisms/ReviewList.vue |
| ErrorState | pages/campaigns/index.vue<br>pages/seat-selection/[id].vue<br>components/organisms/EventGrid.vue<br>components/organisms/QuickPreviewModal.vue |
| EventCard | components/organisms/EventGrid.vue<br>components/organisms/PopularCarousel.vue |
| EventMeta | components/molecules/EventCard.vue<br>components/organisms/BrowseList.vue<br>components/organisms/EventHero.vue<br>components/organisms/QuickPreviewModal.vue |
| FavoriteButton | components/molecules/EventCard.vue<br>components/organisms/EventHero.vue |
| FormField | pages/checkout/payment.vue<br>pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue<br>components/organisms/AddressModal.vue<br>components/organisms/FilterSidebar.vue<br>components/organisms/LoginModal.vue<br>components/organisms/ReviewList.vue |
| Pagination | pages/category/[slug].vue<br>pages/search/index.vue |
| PriceRange | components/organisms/FilterSidebar.vue |
| QuantitySelector | components/molecules/CartItem.vue<br>components/molecules/TicketCategoryRow.vue |
| ReviewItem | components/organisms/ReviewList.vue |
| SearchBar | components/organisms/AppHeader.vue |
| SortSelect | pages/category/[slug].vue<br>pages/search/index.vue |
| StepIndicator | layouts/checkout.vue |
| TicketCategoryRow | pages/event/[id]/index.vue |
| ToastItem | components/organisms/ToastContainer.vue |

## Organizmalar

| Ad | Kullanıldığı dosyalar |
|---|---|
| AccountSidebar | layouts/account.vue |
| AddressModal | pages/account/addresses.vue<br>pages/checkout/index.vue |
| AppFooter | layouts/account.vue<br>layouts/default.vue |
| AppHeader | layouts/account.vue<br>layouts/default.vue |
| BrowseList | pages/index.vue |
| CheckoutSummary | pages/cart.vue<br>pages/checkout/delivery.vue<br>pages/checkout/payment.vue |
| DiscoverBar | pages/index.vue |
| EventGrid | pages/campaigns/[slug].vue<br>pages/category/[slug].vue<br>pages/event/[id]/index.vue<br>pages/favorites.vue<br>pages/index.vue<br>pages/search/index.vue<br>pages/venue/[slug].vue |
| EventHero | pages/event/[id]/index.vue |
| FilterDrawer | pages/category/[slug].vue<br>pages/search/index.vue |
| FilterSidebar | pages/category/[slug].vue<br>pages/search/index.vue<br>components/organisms/FilterDrawer.vue |
| HeroCarousel | pages/index.vue |
| LoginModal | app.vue |
| MegaMenu | components/organisms/AppHeader.vue |
| MiniCartDrawer | app.vue |
| MobileMenuDrawer | app.vue |
| PopularCarousel | pages/index.vue |
| QuickPreviewModal | app.vue |
| ReviewList | pages/account/reviews.vue<br>pages/event/[id]/index.vue |
| SeatMap | pages/seat-selection/[id].vue |
| ToastContainer | app.vue |

## Layoutlar

| Ad | Kullanıldığı dosyalar |
|---|---|
| account | pages/account/addresses.vue<br>pages/account/index.vue<br>pages/account/orders/[id].vue<br>pages/account/orders/index.vue<br>pages/account/reviews.vue<br>pages/favorites.vue |
| auth | pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue |
| checkout | pages/checkout/delivery.vue<br>pages/checkout/index.vue<br>pages/checkout/payment.vue<br>pages/checkout/success.vue |
| default | layout belirtmeyen sayfalar |

## Store’lar

| Ad | Kullanıldığı dosyalar |
|---|---|
| auth | components/organisms/AccountSidebar.vue<br>components/organisms/AppHeader.vue<br>components/organisms/MobileMenuDrawer.vue<br>components/organisms/ReviewList.vue<br>composables/useAddresses.ts<br>composables/useAuth.ts<br>composables/useOrders.ts<br>composables/useReviews.ts<br>stores/cart.ts<br>stores/favorites.ts<br>middleware/auth.ts<br>middleware/guest.ts<br>plugins/init.client.ts |
| cart | pages/cart.vue<br>components/organisms/AppHeader.vue<br>composables/useCart.ts<br>composables/useOrders.ts<br>middleware/cart-not-empty.ts<br>plugins/init.client.ts |
| catalog | components/organisms/AppHeader.vue<br>components/organisms/DiscoverBar.vue<br>components/organisms/FilterSidebar.vue<br>components/organisms/MobileMenuDrawer.vue |
| favorites | pages/favorites.vue<br>composables/useFavoriteToggle.ts<br>plugins/init.client.ts |
| ui | pages/account/addresses.vue<br>pages/category/[slug].vue<br>pages/checkout/index.vue<br>pages/search/index.vue<br>components/organisms/AddressModal.vue<br>components/organisms/AppHeader.vue<br>components/organisms/EventGrid.vue<br>components/organisms/FilterDrawer.vue<br>components/organisms/LoginModal.vue<br>components/organisms/MiniCartDrawer.vue<br>components/organisms/MobileMenuDrawer.vue<br>components/organisms/QuickPreviewModal.vue<br>components/organisms/ReviewList.vue<br>components/organisms/ToastContainer.vue<br>composables/useAuth.ts<br>composables/useCart.ts<br>composables/useFavoriteToggle.ts<br>composables/useToast.ts |

## Composable’lar

| Ad | Kullanıldığı dosyalar |
|---|---|
| useAddresses | pages/account/addresses.vue<br>pages/checkout/index.vue<br>components/organisms/AddressModal.vue |
| useAuth | pages/account/index.vue<br>pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue<br>components/organisms/AccountSidebar.vue<br>components/organisms/AppHeader.vue<br>components/organisms/LoginModal.vue<br>components/organisms/MobileMenuDrawer.vue |
| useCart | pages/event/[id]/index.vue<br>pages/seat-selection/[id].vue<br>components/organisms/CheckoutSummary.vue<br>components/organisms/MiniCartDrawer.vue |
| useDebounce | composables/useSearchSuggestions.ts |
| useEventFilters | pages/category/[slug].vue<br>pages/search/index.vue<br>components/organisms/FilterSidebar.vue |
| useEventPreview | components/organisms/QuickPreviewModal.vue |
| useEvents | pages/category/[slug].vue<br>pages/event/[id]/index.vue<br>pages/index.vue<br>pages/search/index.vue<br>pages/seat-selection/[id].vue |
| useFavoriteToggle | components/organisms/EventGrid.vue<br>components/organisms/EventHero.vue<br>components/organisms/PopularCarousel.vue |
| useFirebase | composables/useAddresses.ts<br>composables/useOrders.ts<br>composables/useReviews.ts<br>stores/auth.ts<br>stores/cart.ts<br>stores/favorites.ts |
| useFormValidation | pages/checkout/payment.vue<br>pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue<br>components/organisms/AddressModal.vue<br>components/organisms/LoginModal.vue |
| useOrders | pages/account/orders/[id].vue<br>pages/account/orders/index.vue<br>pages/checkout/payment.vue |
| useReviews | components/organisms/ReviewList.vue |
| useSearchSuggestions | components/organisms/AppHeader.vue |
| useSeatSelection | pages/seat-selection/[id].vue |
| useToast | composables/useAuth.ts<br>composables/useCart.ts<br>composables/useSeatSelection.ts |

## Middleware

| Ad | Kullanıldığı dosyalar |
|---|---|
| auth | pages/account/addresses.vue<br>pages/account/index.vue<br>pages/account/orders/[id].vue<br>pages/account/orders/index.vue<br>pages/account/reviews.vue<br>pages/checkout/delivery.vue<br>pages/checkout/index.vue<br>pages/checkout/payment.vue<br>pages/checkout/success.vue<br>pages/favorites.vue |
| cart-not-empty | pages/checkout/delivery.vue<br>pages/checkout/index.vue<br>pages/checkout/payment.vue |
| guest | pages/forgot-password.vue<br>pages/login.vue<br>pages/register.vue |
