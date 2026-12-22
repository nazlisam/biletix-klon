<script setup lang="ts">
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import EventMeta from '~/components/molecules/EventMeta.vue'
import type { EventListItem } from '~/types'

defineProps<{ events: EventListItem[]; tabs: { slug: string; label: string }[]; active: string }>()
const emit = defineEmits<{ select: [slug: string] }>()
</script>

<template>
  <div>
    <div class="tabs">
      <button v-for="t in tabs" :key="t.slug" type="button" class="tab" :aria-pressed="t.slug === active" @click="emit('select', t.slug)">{{ t.label }}</button>
    </div>
    <ul class="list">
      <li v-for="e in events" :key="e.id">
        <NuxtLink :to="`/event/${e.id}`" class="item">
          <BaseImage class="item__img" :src="e.imageUrl" :alt="e.title" ratio="16 / 10" />
          <span><strong>{{ e.title }}</strong><EventMeta :date="e.nextSessionAt" :city="e.city" /><BasePrice :amount="e.minPrice" /></span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.tabs { display: flex; justify-content: center; flex-wrap: wrap; gap: 24px; padding: 10px; border-radius: 999px; box-shadow: var(--shadow); }
.tab { border: 0; background: transparent; padding: 6px 18px; border-radius: 999px; font: inherit; color: var(--color-muted); cursor: pointer; }
.tab[aria-pressed='true'] { background: var(--color-primary); color: #fff; }
.list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 0; list-style: none; }
.item { display: grid; grid-template-columns: 110px 1fr; gap: 12px; font-size: 0.85rem; }
@media (max-width: 960px) { .list { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .list { grid-template-columns: 1fr; } }
</style>
