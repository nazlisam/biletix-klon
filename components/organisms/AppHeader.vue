<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, resolveComponent } from 'vue'
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseLogo from '~/components/atoms/BaseLogo.vue'
import MegaMenu from '~/components/organisms/MegaMenu.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import { useAuth } from '~/composables/useAuth'
import { useSearchSuggestions } from '~/composables/useSearchSuggestions'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useCatalogStore } from '~/stores/catalog'
import { useUiStore } from '~/stores/ui'
import type { SearchSuggestion } from '~/types'

const link = resolveComponent('NuxtLink')
const auth = useAuthStore()
const cart = useCartStore()
const ui = useUiStore()
const catalog = useCatalogStore()
const { logout } = useAuth()
const { query, suggestions } = useSearchSuggestions()

// Kategori menüsü SSR'da da dolu gelsin (Pinia durumu payload ile taşınır)
useAsyncData('catalog-categories', async () => {
  await catalog.fetchCategories()
  return true
})

const menuOpen = ref(false)
const menuRoot = ref<HTMLElement | null>(null)

const accountItems = [
  { key: 'profile', label: 'Profilim', to: '/account?tab=profile', icon: 'user' },
  { key: 'addresses', label: 'Adreslerim', to: '/account?tab=addresses', icon: 'home' },
  { key: 'tickets', label: 'Biletlerim', to: '/account?tab=orders', icon: 'ticket' },
  { key: 'favorites', label: 'Takip Ettiklerim', to: '/favorites', icon: 'ticket' },
  { key: 'fan', label: 'Taraftar Bilgileri', to: '/account?tab=fan', icon: 'ticket' },
] as const

const cartLabel = computed(() => `Sepet, ${cart.totalQuantity} bilet`)
const onSearch = (q: string) => navigateTo({ path: '/search', query: { q } })
const onSelect = (s: SearchSuggestion) => navigateTo(s.linkTo)

function handleOutsideClick(e: MouseEvent) {
  if (menuRoot.value && !menuRoot.value.contains(e.target as Node)) {
    menuOpen.value = false
  }
}

async function handleLogout() {
  menuOpen.value = false
  await logout()
  await navigateTo('/')
}

onMounted(() => document.addEventListener('click', handleOutsideClick))
onBeforeUnmount(() => document.removeEventListener('click', handleOutsideClick))
</script>

<template>
  <header class="header">
    <div class="header__top">
      <BaseButton
        class="header__menu"
        variant="ghost"
        aria-label="Menüyü aç"
        @click="ui.openDrawer('mobile-menu')"
      >
        <BaseIcon name="menu" />
      </BaseButton>

      <component :is="link" to="/" class="header__logo" aria-label="Ana sayfa">
        <BaseLogo light />
      </component>

      <MegaMenu />

      <div class="header__search">
        <SearchBar
          v-model="query"
          :suggestions="suggestions"
          @submit="onSearch"
          @select="onSelect"
        />
      </div>

      <nav class="header__actions" aria-label="Hesap ve sepet">
        <div ref="menuRoot" class="account">
          <button
            v-if="auth.user"
            type="button"
            class="account__trigger"
            :aria-expanded="menuOpen"
            @click="menuOpen = !menuOpen"
          >
            <BaseAvatar :name="auth.user.displayName" :size="34" />
            <span class="account__text">
              <span class="account__title">
                Hesabım
                <BaseIcon name="chevron-down" :size="16" />
              </span>
              <span class="account__sub">{{ auth.user.displayName }}</span>
            </span>
          </button>

          <button
            v-else
            type="button"
            class="account__trigger"
            @click="ui.openModal('login')"
          >
            <BaseIcon name="user" :size="28" />
            <span class="account__text">
              <span class="account__title">Hesabım</span>
              <span class="account__sub">Giriş Yap/Üye Ol</span>
            </span>
          </button>

          <div v-if="menuOpen && auth.user" class="account__menu" role="menu">
            <component
              :is="link"
              v-for="item in accountItems"
              :key="item.key"
              :to="item.to"
              class="account__item"
              role="menuitem"
              @click="menuOpen = false"
            >
              <svg
                v-if="item.icon === 'user'"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke-linecap="round" />
              </svg>
              <svg
                v-else-if="item.icon === 'home'"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                aria-hidden="true"
              >
                <path
                  d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"
                  stroke-linejoin="round"
                />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                aria-hidden="true"
              >
                <path
                  d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2.5 2.5 0 0 0 0-5V7Z"
                  stroke-linejoin="round"
                />
                <path d="M12 8v1.5M12 12.5V14M12 17v.5" stroke-linecap="round" />
              </svg>
              <span>{{ item.label }}</span>
            </component>

            <button
              type="button"
              class="account__item account__item--danger"
              role="menuitem"
              @click="handleLogout"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                <path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8" stroke-linecap="round" />
                <path d="M10 12h10m0 0-3.5-3.5M20 12l-3.5 3.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          class="basket"
          :aria-label="cartLabel"
          @click="ui.openDrawer('mini-cart')"
        >
          <span class="basket__icon">
            <BaseIcon name="cart" :size="28" />
            <BaseBadge variant="danger" class="basket__count">{{ cart.totalQuantity }}</BaseBadge>
          </span>
          <span class="basket__label">Sepetim</span>
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--color-primary);
  color: #fff;
}

.header__top {
  display: flex;
  align-items: center;
  gap: clamp(12px, 3vw, 56px);
  min-height: 100px;
  padding: 8px clamp(16px, 3.3vw, 63px);
}

.header__logo,
.header__actions {
  flex: none;
}

.header__search {
  flex: 1;
  max-width: 370px;
  margin-left: auto;
  color: var(--color-text);
}

.header__actions {
  display: flex;
  align-items: center;
  gap: 24px;
}

.header__menu {
  display: none;
  color: #fff;
  background: transparent;
  border-color: transparent;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
}

.account {
  position: relative;
}

.account__trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 4px;
}

.account__text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.3;
}

.account__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
}

.account__sub {
  font-size: 0.9rem;
  opacity: 0.95;
}

.account__menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  min-width: 248px;
  padding: 8px 0;
  background: #fff;
  color: #1f2937;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.22);
  z-index: 120;
}

.account__item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 20px;
  color: #1f2937;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 500;
  text-align: left;
}

.account__item svg {
  width: 21px;
  height: 21px;
  flex: none;
  color: #111827;
}

.account__item:hover {
  background: #f3f4f6;
}

.basket {
  display: flex;
  align-items: center;
  gap: 12px;
}

.basket__icon {
  position: relative;
  display: inline-flex;
}

.basket__count {
  position: absolute;
  top: -10px;
  right: -10px;
}

@media (max-width: 1200px) {
  .header__menu {
    display: inline-flex;
  }
}

@media (max-width: 700px) {
  .header__top {
    flex-wrap: wrap;
    gap: 8px;
    min-height: 0;
  }

  .header__search {
    order: 5;
    flex-basis: 100%;
    max-width: none;
  }

  .header__actions {
    margin-left: auto;
    gap: 16px;
  }

  .account__text,
  .basket__label {
    display: none;
  }
}

.header__search :deep(button[type='submit']) {
  display: none;
}
</style>