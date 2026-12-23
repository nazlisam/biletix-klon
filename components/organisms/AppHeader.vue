<script setup lang="ts">
import { computed, resolveComponent } from 'vue'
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

const cartLabel = computed(() => `Sepet, ${cart.totalQuantity} bilet`)
const onSearch = (q: string) => navigateTo({ path: '/search', query: { q } })
const onSelect = (s: SearchSuggestion) => navigateTo(s.linkTo)
</script>

<template>
  <header class="header">
    <div class="header__top">
      <BaseButton class="header__menu" variant="ghost" aria-label="Menüyü aç" @click="ui.openDrawer('mobile-menu')">
        <BaseIcon name="menu" />
      </BaseButton>
      <component :is="link" to="/" class="header__logo" aria-label="Ana sayfa"><BaseLogo light /></component>
      <MegaMenu />
      <div class="header__search">
        <SearchBar v-model="query" :suggestions="suggestions" @submit="onSearch" @select="onSelect" />
      </div>

      <nav class="header__actions" aria-label="Hesap ve sepet">
        <div class="account">
          <BaseAvatar v-if="auth.user" :name="auth.user.displayName" :size="30" />
          <BaseIcon v-else name="user" :size="28" />
          <div class="account__text">
            <component :is="link" to="/account" class="account__title">Hesabım <BaseIcon name="chevron-down" :size="16" /></component>
            <span v-if="auth.user" class="account__sub">{{ auth.user.displayName }}</span>
            <button v-else type="button" class="account__sub" @click="ui.openModal('login')">Giriş Yap/Üye Ol</button>
          </div>
          <div class="account__menu">
            <component :is="link" to="/account">Profilim</component>
            <component :is="link" to="/account/orders">Siparişlerim</component>
            <component :is="link" to="/favorites">Favorilerim</component>
            <button v-if="auth.user" type="button" @click="logout">Çıkış yap</button>
            <component :is="link" v-else to="/register">Üye ol</component>
          </div>
        </div>
        <button type="button" class="basket" :aria-label="cartLabel" @click="ui.openDrawer('mini-cart')">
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
.header { position: sticky; top: 0; z-index: 100; background: var(--color-primary); color: #fff; }
.header__top { display: flex; align-items: center; gap: clamp(12px, 3vw, 56px); min-height: 100px; padding: 8px clamp(16px, 3.3vw, 63px); }
.header__logo, .header__actions { flex: none; }
.header__search { flex: 1; max-width: 370px; margin-left: auto; color: var(--color-text); }
.header__actions { display: flex; align-items: center; gap: 24px; }
.header__menu { display: none; color: #fff; background: transparent; border-color: transparent; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.account { position: relative; display: flex; align-items: center; gap: 10px; }
.account__text { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.4; }
.account__title { display: inline-flex; align-items: center; gap: 6px; }
.account__menu { display: none; position: absolute; top: 100%; right: 0; min-width: 180px; padding: 8px 0; background: #fff; color: var(--color-text); border-radius: var(--radius); box-shadow: var(--shadow); }
.account__menu > * { display: block; width: 100%; padding: 8px 16px; text-align: left; }
.account__menu > *:hover { background: var(--color-surface); }
.account:hover .account__menu, .account:focus-within .account__menu { display: block; }
.basket { display: flex; align-items: center; gap: 12px; }
.basket__icon { position: relative; display: inline-flex; }
.basket__count { position: absolute; top: -10px; right: -10px; }
@media (max-width: 1200px) {
  .header__menu { display: inline-flex; }
}
@media (max-width: 700px) {
  .header__top { flex-wrap: wrap; gap: 8px; min-height: 0; }
  .header__search { order: 5; flex-basis: 100%; max-width: none; }
  .header__actions { margin-left: auto; gap: 16px; }
  .account__text, .basket__label { display: none; }
}
.header__search :deep(button[type='submit']) { display: none; }
</style>
