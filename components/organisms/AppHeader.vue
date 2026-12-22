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
    <div class="header__strip"><div class="container header__striprow"><span>Dil: TR · Bölge: Türkiye</span><NuxtLink to="/faq">Yardım</NuxtLink></div></div>
    <div class="container header__top">
      <BaseButton class="header__menu" variant="ghost" aria-label="Menüyü aç" @click="ui.openDrawer('mobile-menu')">
        <BaseIcon name="menu" />
      </BaseButton>
      <component :is="link" to="/" class="header__logo" aria-label="Ana sayfa"><BaseLogo /></component>

      <div class="header__search">
        <SearchBar v-model="query" :suggestions="suggestions" @submit="onSearch" @select="onSelect" />
      </div>

      <nav class="header__actions" aria-label="Hesap ve sepet">
        <component :is="link" to="/favorites" class="header__icon" aria-label="Favorilerim"><BaseIcon name="heart" /></component>
        <BaseButton class="header__cart" variant="ghost" :aria-label="cartLabel" @click="ui.openDrawer('mini-cart')">
          <BaseIcon name="cart" />
          <BaseBadge v-if="cart.totalQuantity > 0" variant="danger" class="header__count">{{ cart.totalQuantity }}</BaseBadge>
        </BaseButton>
        <template v-if="auth.user">
          <component :is="link" to="/account" class="header__user">
            <BaseAvatar :name="auth.user.displayName" :size="30" />
            <span class="header__name">{{ auth.user.displayName }}</span>
          </component>
          <BaseButton variant="ghost" size="sm" @click="logout">Çıkış</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" size="sm" @click="ui.openModal('login')">Giriş yap</BaseButton>
          <BaseButton to="/register" size="sm" class="header__register">Üye ol</BaseButton>
        </template>
      </nav>
    </div>

    <MegaMenu />
  </header>
</template>

<style scoped>
.header { position: sticky; top: 0; z-index: 100; background: var(--color-bg); border-bottom: 1px solid var(--color-border); }
.header__top { display: flex; align-items: center; gap: 16px; padding-block: 10px; }
.header__logo { flex: none; }
.header__search { flex: 1; max-width: 560px; }
.header__actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.header__icon { display: inline-flex; padding: 8px; border-radius: var(--radius); }
.header__icon:hover { background: var(--color-surface); }
.header__cart { position: relative; }
.header__count { position: absolute; top: -2px; right: -2px; }
.header__user { display: inline-flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: var(--radius); }
.header__user:hover { background: var(--color-surface); }
.header__name { font-size: 0.875rem; font-weight: 600; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.header__menu { display: none; }
.header__cats { border-top: 1px solid var(--color-border); background: var(--color-surface); }
.header__catlist { display: flex; gap: 20px; margin: 0; padding-block: 8px; list-style: none; overflow-x: auto; white-space: nowrap; }
.header__cat { font-size: 0.875rem; font-weight: 600; }
.header__cat:hover, .header__cat.router-link-active { color: var(--color-primary); }
@media (max-width: 860px) {
  .header__menu { display: inline-flex; }
  .header__cats, .header__name, .header__register { display: none; }
  .header__top { flex-wrap: wrap; }
  .header__search { order: 5; flex-basis: 100%; max-width: none; }
}
.header { border-bottom: 0; background: var(--color-primary); color: #fff; }
.header__strip { background: #1f262d; font-size: 0.75rem; }
.header__striprow { display: flex; justify-content: space-between; padding-block: 6px; }
.header__top :deep(a), .header__top > :deep(button), .header__actions :deep(button) { color: #fff; border-color: transparent; background: transparent; }
.header__search { color: var(--color-text); }
.header__top .header__logo { background: #fff; border-radius: var(--radius); padding: 2px 8px; }.header__logo { background: #fff; border-radius: var(--radius); padding: 2px 8px; }
.header__logo, .header__logo :deep(*) { color: var(--color-primary); }
.header__cats { border: 0; background: transparent; }
.header__cat:hover, .header__cat.router-link-active { color: #fff; text-decoration: underline; text-underline-offset: 6px; }
</style>
