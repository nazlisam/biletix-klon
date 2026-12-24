<script setup lang="ts">
import { ref, resolveComponent } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import { useAuth } from '~/composables/useAuth'
import { useAuthStore } from '~/stores/auth'

interface NavChild {
  label: string
  to: RouteLocationRaw
  tab?: 'profile' | 'password' | 'addresses' | 'notifications'
}

interface NavGroup {
  key: string
  label: string
  iconName: 'ticket' | 'settings'
  children: NavChild[]
}

const link = resolveComponent('NuxtLink')
const route = useRoute()
const auth = useAuthStore()
const { logout } = useAuth()

const groups: NavGroup[] = [
  {
    key: 'tickets',
    label: 'Biletlerim',
    iconName: 'ticket',
    children: [
      { label: 'Gelecek Etkinlikler', to: '/account/tickets/upcoming' },
      { label: 'Geçmiş Etkinlikler', to: '/account/tickets/past' },
      { label: 'Sezonluk Biletlerim', to: '/account/tickets/seasonal' },
      { label: 'Tüm Siparişler', to: '/account?tab=orders' },
      { label: 'Takip Ettiklerim', to: '/favorites' },
      { label: 'Yorumlarım', to: '/account/reviews' },
    ],
  },
  {
    key: 'settings',
    label: 'Hesap Ayarları',
    iconName: 'settings',
    children: [
      { label: 'Kişisel Bilgilerim', to: { path: '/account', query: { tab: 'profile' } }, tab: 'profile' },
      { label: 'Şifre Değişikliği', to: { path: '/account', query: { tab: 'password' } }, tab: 'password' },
      { label: 'Adreslerim', to: { path: '/account', query: { tab: 'addresses' } }, tab: 'addresses' },
      { label: 'Bildirim Tercihleri', to: { path: '/account', query: { tab: 'notifications' } }, tab: 'notifications' },
    ],
  },
  {
    key: 'fan',
    label: 'Taraftar',
    iconName: 'ticket',
    children: [
      { label: 'Taraftar Bilgileri', to: '/account/fan-info' },
      { label: 'Maçlarım', to: '/account/fan/matches' },
      { label: 'Kombinelerim', to: '/account/fan/season-passes' },
      { label: 'Dijital Üyelik Kartı', to: '/account/fan/digital-card' },
    ],
  },
]

const openGroups = ref<Record<string, boolean>>({
  tickets: false,
  settings: true,
  fan: false,
})

function toggle(key: string) {
  if (key === 'tickets' && route.fullPath !== '/account?tab=orders') {
    openGroups.value[key] = true
    return navigateTo('/account?tab=orders')
  }
  openGroups.value[key] = !openGroups.value[key]
}

function childKey(c: NavChild) {
  if (typeof c.to === 'string') return c.to
  return `${c.to.path}?tab=${c.tab ?? ''}`
}

function isSubActive(c: NavChild) {
  if (c.tab) {
    const currentTab = typeof route.query.tab === 'string' ? route.query.tab : 'profile'
    return route.path === '/account' && currentTab === c.tab
  }
  return typeof c.to === 'string' && route.path === c.to
}
</script>

<template>
  <aside class="side" aria-label="Hesap menüsü">
    <div v-if="auth.user" class="side__hero">
      <div class="side__avatar" aria-hidden="true">
        <BaseIcon name="user" :size="36" />
      </div>
      <strong class="side__name">{{ auth.user.displayName }}</strong>
      <p class="side__welcome">Tekrar Hoşgeldin!</p>
    </div>

    <div class="side__body">
      <nav>
        <ul class="side__groups">
          <li v-for="g in groups" :key="g.key" class="side__group">
            <button
              type="button"
              class="side__parent"
              :class="{ 'side__parent--active': openGroups[g.key] }"
              :aria-expanded="openGroups[g.key]"
              @click="toggle(g.key)"
            >
              <span class="side__parent-left">
                <span class="side__icon" aria-hidden="true">
                  <svg v-if="g.iconName === 'settings'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <BaseIcon v-else name="ticket" :size="20" />
                </span>
                <span>{{ g.label }}</span>
              </span>
              <BaseIcon
                name="chevron-down"
                :size="18"
                class="side__chevron"
                :style="{ transform: openGroups[g.key] ? 'rotate(180deg)' : 'none' }"
              />
            </button>

            <ul v-if="openGroups[g.key]" class="side__sub">
              <li v-for="c in g.children" :key="childKey(c)">
                <component
                  :is="link"
                  :to="c.to"
                  class="side__sublink"
                  :class="{ 'side__sublink--active': isSubActive(c) }"
                >
                  {{ c.label }}
                </component>
              </li>
            </ul>
          </li>
        </ul>
      </nav>

      <button type="button" class="side__logout" @click="logout">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span>Çıkış Yap</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.side { display: flex; flex-direction: column; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: var(--shadow); }
.side__hero { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 28px 20px 24px; background: linear-gradient(180deg, #0056d6 0%, #003b9a 100%); color: #fff; }
.side__avatar { width: 72px; height: 72px; border-radius: 999px; background: rgba(255, 255, 255, 0.18); display: grid; place-items: center; margin-bottom: 4px; }
.side__name { font-size: 1.05rem; font-weight: 700; }
.side__welcome { margin: 0; font-size: 0.9rem; opacity: 0.92; }
.side__body { padding: 16px 20px 20px; }
.side__groups, .side__sub { margin: 0; padding: 0; list-style: none; }
.side__group { border-bottom: 1px solid #eceff4; padding: 12px 0; }
.side__parent { width: 100%; background: none; border: 0; padding: 4px 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px; font: inherit; font-weight: 700; color: #222; }
.side__parent-left { display: inline-flex; align-items: center; gap: 12px; }
.side__parent--active, .side__parent--active .side__icon, .side__chevron { color: #0056d6; }
.side__icon { display: inline-flex; color: #222; }
.side__chevron { transition: transform 0.15s ease; }
.side__sub { margin-top: 10px; padding-left: 34px; display: flex; flex-direction: column; gap: 10px; }
.side__sublink { font-size: 0.95rem; color: #3a3f47; text-decoration: none; }
.side__sublink--active { color: #0056d6; font-weight: 600; }
.side__logout { width: 100%; margin-top: 16px; padding: 10px 8px; background: none; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; color: #e53935; font-weight: 700; font-size: 1rem; }
</style>