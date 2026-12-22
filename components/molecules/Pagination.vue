<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = defineProps<{ page: number; totalPages: number }>()
const emit = defineEmits<{ change: [page: number] }>()

// Örn. 1 … 4 [5] 6 … 20
const items = computed<(number | '…')[]>(() => {
  const { page, totalPages } = props
  const wanted = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...wanted].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…')
    out.push(p)
  })
  return out
})

function go(p: number) {
  if (p >= 1 && p <= props.totalPages && p !== props.page) emit('change', p)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pager" aria-label="Sayfalama">
    <BaseButton variant="ghost" size="sm" aria-label="Önceki sayfa" :disabled="page <= 1" @click="go(page - 1)">
      <BaseIcon name="chevron-left" :size="16" />
    </BaseButton>
    <template v-for="(it, i) in items" :key="`${it}-${i}`">
      <span v-if="it === '…'" class="pager__gap" aria-hidden="true">…</span>
      <BaseButton v-else :variant="it === page ? 'primary' : 'ghost'" size="sm" :aria-current="it === page ? 'page' : undefined" @click="go(it)">
        {{ it }}
      </BaseButton>
    </template>
    <BaseButton variant="ghost" size="sm" aria-label="Sonraki sayfa" :disabled="page >= totalPages" @click="go(page + 1)">
      <BaseIcon name="chevron-right" :size="16" />
    </BaseButton>
  </nav>
</template>

<style scoped>
.pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px; }
.pager__gap { padding: 0 6px; color: var(--color-muted); }
</style>
