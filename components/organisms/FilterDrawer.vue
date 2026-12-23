<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import FilterSidebar from '~/components/organisms/FilterSidebar.vue'
import { useUiStore } from '~/stores/ui'

defineProps<{ currentCategory?: string }>()
const ui = useUiStore()
const open = computed(() => ui.drawer === 'filter')
</script>

<template>
  <BaseOverlay :open="open" align="end" @close="ui.closeDrawer()">
    <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="filter-title">
      <header class="drawer__head">
        <h2 id="filter-title" class="drawer__title">Filtreler</h2>
        <BaseButton variant="ghost" size="sm" aria-label="Kapat" @click="ui.closeDrawer()"><BaseIcon name="close" /></BaseButton>
      </header>
      <div class="drawer__body"><FilterSidebar :current-category="currentCategory" /></div>
      <footer class="drawer__foot"><BaseButton block @click="ui.closeDrawer()">Sonuçları göster</BaseButton></footer>
    </aside>
  </BaseOverlay>
</template>

<style scoped>
.drawer { display: flex; flex-direction: column; width: min(360px, 100%); height: 100%; background: var(--color-bg); }
.drawer__head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--color-border); }
.drawer__title { margin: 0; font-size: 1.125rem; }
.drawer__body { flex: 1; overflow-y: auto; padding: 16px; }
.drawer__foot { padding: 12px 16px; border-top: 1px solid var(--color-border); }
</style>
