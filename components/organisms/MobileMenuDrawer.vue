<script setup lang="ts">
import { computed, resolveComponent } from 'vue'
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import { useAuth } from '~/composables/useAuth'
import { useAuthStore } from '~/stores/auth'
import { useCatalogStore } from '~/stores/catalog'
import { useUiStore } from '~/stores/ui'

const link = resolveComponent('NuxtLink')
const ui = useUiStore()
const auth = useAuthStore()
const catalog = useCatalogStore()
const { logout } = useAuth()
const open = computed(() => ui.drawer === 'mobile-menu')

function openLogin() {
  ui.closeDrawer()
  ui.openModal('login')
}
async function signOut() {
  ui.closeDrawer()
  await logout()
}
</script>

<template>
  <BaseOverlay :open="open" align="start" @close="ui.closeDrawer()">
    <nav class="menu" role="dialog" aria-modal="true" aria-label="Menü">
      <header class="menu__head">
        <div v-if="auth.user" class="menu__user"><BaseAvatar :name="auth.user.displayName" /><strong>{{ auth.user.displayName }}</strong></div>
        <strong v-else>Menü</strong>
        <BaseButton variant="ghost" size="sm" aria-label="Kapat" @click="ui.closeDrawer()"><BaseIcon name="close" /></BaseButton>
      </header>

      <ul class="menu__list">
        <li v-for="c in catalog.categories" :key="c.id">
          <component :is="link" :to="`/category/${c.slug}`" class="menu__link" @click="ui.closeDrawer()">{{ c.name }}</component>
        </li>
      </ul>
      <BaseDivider />
      <ul class="menu__list">
        <li><component :is="link" to="/campaigns" class="menu__link" @click="ui.closeDrawer()">Kampanyalar</component></li>
        <li><component :is="link" to="/favorites" class="menu__link" @click="ui.closeDrawer()">Takip Ettiklerim</component></li>
        <li v-if="auth.user"><component :is="link" to="/account" class="menu__link" @click="ui.closeDrawer()">Hesabım</component></li>
        <li><component :is="link" to="/faq" class="menu__link" @click="ui.closeDrawer()">Yardım</component></li>
      </ul>
      <div class="menu__foot">
        <BaseButton v-if="auth.user" variant="outline" block @click="signOut">Çıkış yap</BaseButton>
        <template v-else>
          <BaseButton block @click="openLogin">Giriş yap</BaseButton>
          <BaseButton to="/register" variant="outline" block @click="ui.closeDrawer()">Üye ol</BaseButton>
        </template>
      </div>
    </nav>
  </BaseOverlay>
</template>

<style scoped>
.menu { display: flex; flex-direction: column; width: min(320px, 85%); height: 100%; overflow-y: auto; background: var(--color-bg); }
.menu__head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--color-border); }
.menu__user { display: flex; align-items: center; gap: 10px; }
.menu__list { margin: 0; padding: 8px 0; list-style: none; }
.menu__link { display: block; padding: 10px 16px; font-weight: 600; }
.menu__link:hover { background: var(--color-surface); }
.menu__foot { display: flex; flex-direction: column; gap: 8px; margin-top: auto; padding: 16px; }
</style>
