<script setup lang="ts">
import { resolveComponent } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

export interface BreadcrumbItem { label: string; to?: string }
defineProps<{ items: BreadcrumbItem[] }>()
const link = resolveComponent('NuxtLink')
</script>

<template>
  <nav aria-label="Sayfa yolu" class="crumbs">
    <ol class="crumbs__list">
      <li v-for="(item, i) in items" :key="`${i}-${item.label}`" class="crumbs__item">
        <component :is="link" v-if="item.to && i < items.length - 1" :to="item.to" class="crumbs__link">{{ item.label }}</component>
        <span v-else :aria-current="i === items.length - 1 ? 'page' : undefined" class="crumbs__current">{{ item.label }}</span>
        <BaseIcon v-if="i < items.length - 1" name="chevron-right" :size="14" />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.crumbs__list { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0; padding: 0; list-style: none; font-size: 0.875rem; color: var(--color-muted); }
.crumbs__item { display: inline-flex; align-items: center; gap: 4px; }
.crumbs__link:hover { color: var(--color-primary); text-decoration: underline; }
.crumbs__current { color: var(--color-text); font-weight: 600; }
</style>
