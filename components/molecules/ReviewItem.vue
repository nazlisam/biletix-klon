<script setup lang="ts">
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import { formatDate } from '~/utils/format'
import type { Review } from '~/types'

defineProps<{ review: Review; canDelete?: boolean }>()
const emit = defineEmits<{ delete: [id: string] }>()
</script>

<template>
  <article class="review">
    <BaseAvatar :name="review.userName" :size="40" />
    <div class="review__body">
      <header class="review__head">
        <strong>{{ review.userName }}</strong>
        <time :datetime="review.createdAt" class="review__date">{{ formatDate(review.createdAt) }}</time>
      </header>
      <BaseRating :value="review.rating" :size="14" />
      <p class="review__text">{{ review.comment }}</p>
      <BaseButton v-if="canDelete" variant="ghost" size="sm" @click="emit('delete', review.id)">Sil</BaseButton>
    </div>
  </article>
</template>

<style scoped>
.review { display: flex; gap: 12px; padding: 16px 0; border-bottom: 1px solid var(--color-border); }
.review__body { flex: 1; display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.review__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
.review__date { font-size: 0.8125rem; color: var(--color-muted); }
.review__text { margin: 4px 0 0; white-space: pre-line; }
</style>
