<script setup lang="ts">
import { resolveComponent } from 'vue'
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName } from '~/types'
import { useAuth } from '~/composables/useAuth'
import { useAuthStore } from '~/stores/auth'

const link = resolveComponent('NuxtLink')
const auth = useAuthStore()
const { logout } = useAuth()

const items: { label: string; to: string; icon: IconName }[] = [
  { label: 'Profilim', to: '/account', icon: 'user' },
  { label: 'Siparişlerim', to: '/account/orders', icon: 'ticket' },
  { label: 'Adreslerim', to: '/account/addresses', icon: 'map-pin' },
  { label: 'Favorilerim', to: '/favorites', icon: 'heart' },
  { label: 'Yorumlarım', to: '/account/reviews', icon: 'star' }
]
</script>

<template>
  <aside class="side" aria-label="Hesap menüsü">
    <div v-if="auth.user" class="side__user">
      <BaseAvatar :name="auth.user.displayName" :size="48" />
      <div><strong>{{ auth.user.displayName }}</strong><p class="side__mail">{{ auth.user.email }}</p></div>
    </div>
    <nav>
      <ul class="side__list">
        <li v-for="i in items" :key="i.to">
          <component :is="link" :to="i.to" class="side__link" active-class="side__link--active" exact-active-class="side__link--active">
            <BaseIcon :name="i.icon" :size="18" />{{ i.label }}
          </component>
        </li>
      </ul>
    </nav>
    <BaseButton variant="outline" block @click="logout">Çıkış yap</BaseButton>
  </aside>
</template>

<style scoped>
.side { display: flex; flex-direction: column; gap: 16px; padding: 16px; background: var(--color-surface); border-radius: var(--radius-lg); }
.side__user { display: flex; align-items: center; gap: 12px; }
.side__mail { margin: 0; font-size: 0.8125rem; color: var(--color-muted); word-break: break-all; }
.side__list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; }
.side__link { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: var(--radius); font-weight: 600; }
.side__link:hover { background: var(--color-bg); }
.side__link--active { background: var(--color-primary-soft); color: var(--color-primary); }
</style>
