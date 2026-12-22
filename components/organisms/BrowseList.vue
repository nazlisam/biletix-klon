<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import EventMeta from '~/components/molecules/EventMeta.vue'
import type { EventListItem } from '~/types'

const props = withDefaults(defineProps<{ events: EventListItem[]; tabs: { slug: string; label: string }[]; active: string; perPage?: number }>(), { perPage: 15 })
const emit = defineEmits<{ select: [slug: string] }>()

const page = ref(0)
const pages = computed(() => Math.max(1, Math.ceil(props.events.length / props.perPage)))
const visible = computed(() => props.events.slice(page.value * props.perPage, (page.value + 1) * props.perPage))
watch(() => props.active, () => { page.value = 0 })
</script>

<template>
  <div>
    <div class="tabs">
      <button v-for="t in tabs" :key="t.slug" type="button" class="tab" :aria-pressed="t.slug === active" @click="emit('select', t.slug)">{{ t.label }}</button>
    </div>
    <ul class="list">
      <li v-for="e in visible" :key="e.id">
        <NuxtLink :to="`/event/${e.id}`" class="item">
          <BaseImage :src="e.imageUrl" :alt="e.title" ratio="16 / 10" />
          <span><strong>{{ e.title }}</strong><EventMeta :date="e.nextSessionAt" :city="e.city" /><BasePrice :amount="e.minPrice" /></span>
        </NuxtLink>
      </li>
    </ul>
    <div class="pager">
      <button type="button" aria-label="Önceki" :disabled="page === 0" @click="page--">‹</button>
      <span>{{ page + 1 }}/{{ pages }}</span>
      <button type="button" aria-label="Sonraki" :disabled="page >= pages - 1" @click="page++">›</button>
    </div>
  </div>
</template>

<style scoped>
.tabs { display: flex; justify-content: center; flex-wrap: wrap; gap: 24px; padding: 10px; border-radius: 999px; box-shadow: var(--shadow); }
.tab { border: 0; background: transparent; padding: 6px 18px; border-radius: 999px; font: inherit; color: var(--color-muted); cursor: pointer; }
.tab[aria-pressed='true'] { background: var(--color-primary); color: #fff; }
.list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 0; list-style: none; }
.item { display: grid; grid-template-columns: 110px 1fr; gap: 12px; font-size: 0.85rem; }
.pager { display: flex; justify-content: center; align-items: center; gap: 12px; }
.pager button { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--color-primary); background: #fff; color: var(--color-primary); font-size: 1.25rem; line-height: 1; cursor: pointer; }
.pager button:disabled { opacity: 0.35; cursor: default; }
@media (max-width: 960px) { .list { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .list { grid-template-columns: 1fr; } }
</style>
