<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{ value: number; count?: number; readonly?: boolean; size?: number }>(),
  { readonly: true, size: 16 }
)
const emit = defineEmits<{ 'update:value': [value: number] }>()

const hover = ref(0)
const shown = computed(() => (hover.value || props.value))
const percent = computed(() => `${Math.max(0, Math.min(5, props.value)) * 20}%`)
const STAR = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z'
</script>

<template>
  <span class="rating" :aria-label="`5 üzerinden ${value} puan`" :role="props.readonly ? 'img' : 'group'">
    <!-- Salt okunur: kısmi dolum (örn. 4.3) -->
    <span v-if="props.readonly" class="rating__stars" :style="{ '--s': `${size}px` }">
      <span class="rating__row rating__row--empty" aria-hidden="true">
        <svg v-for="i in 5" :key="i" :width="size" :height="size" viewBox="0 0 24 24"><path :d="STAR" /></svg>
      </span>
      <span class="rating__row rating__row--full" :style="{ width: percent }" aria-hidden="true">
        <svg v-for="i in 5" :key="i" :width="size" :height="size" viewBox="0 0 24 24"><path :d="STAR" /></svg>
      </span>
    </span>
    <!-- Etkileşimli: tıklayarak puan ver -->
    <span v-else class="rating__stars rating__stars--input" @mouseleave="hover = 0">
      <button
        v-for="i in 5"
        :key="i"
        type="button"
        class="rating__btn"
        :class="{ 'rating__btn--on': i <= shown }"
        :aria-label="`${i} yıldız`"
        :aria-pressed="i === value"
        @mouseenter="hover = i"
        @click="emit('update:value', i)"
      >
        <svg :width="size" :height="size" viewBox="0 0 24 24"><path :d="STAR" /></svg>
      </button>
    </span>
    <span v-if="count !== undefined" class="rating__count">({{ count }})</span>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; align-items: center; gap: 6px; }
.rating__stars { position: relative; display: inline-block; line-height: 0; }
.rating__row { display: inline-flex; white-space: nowrap; }
.rating__row svg { flex: none; }
.rating__row--full { position: absolute; inset: 0 auto 0 0; overflow: hidden; }
.rating__row--empty path { fill: var(--color-border); }
.rating__row--full path { fill: var(--color-accent); }
.rating__stars--input { display: inline-flex; gap: 2px; }
.rating__btn { padding: 0; background: none; border: 0; cursor: pointer; line-height: 0; border-radius: var(--radius-sm); }
.rating__btn path { fill: var(--color-border); }
.rating__btn--on path { fill: var(--color-accent); }
.rating__btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.rating__count { font-size: 0.8125rem; color: var(--color-muted); }
</style>
