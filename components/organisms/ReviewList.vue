<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import BaseTextarea from '~/components/atoms/BaseTextarea.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import FormField from '~/components/molecules/FormField.vue'
import ReviewItem from '~/components/molecules/ReviewItem.vue'
import { useReviews } from '~/composables/useReviews'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import type { Review } from '~/types'

// eventId verilirse o etkinliğin yorumları (+ yorum formu), mine verilirse kullanıcının yorumları
const props = defineProps<{ eventId?: string; mine?: boolean }>()

const auth = useAuthStore()
const ui = useUiStore()
const { reviews, loading, fetchForEvent, fetchMine, add, remove } = useReviews()

const rating = ref(0)
const comment = ref('')
const formError = ref('')
const saving = ref(false)

const average = computed(() => (reviews.value.length ? reviews.value.reduce((n, r) => n + r.rating, 0) / reviews.value.length : 0))

onMounted(() => { void (props.mine ? fetchMine() : props.eventId ? fetchForEvent(props.eventId) : undefined) })

async function submit() {
  formError.value = ''
  if (rating.value < 1) return void (formError.value = 'Lütfen puan verin')
  if (comment.value.trim().length < 10) return void (formError.value = 'Yorum en az 10 karakter olmalı')
  if (!props.eventId) return
  saving.value = true
  try {
    await add(props.eventId, rating.value as Review['rating'], comment.value.trim())
    rating.value = 0
    comment.value = ''
    ui.pushToast('success', 'Yorumunuz eklendi')
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'Yorum eklenemedi'
  } finally {
    saving.value = false
  }
}
const canDelete = (r: Review) => props.mine || r.userId === auth.user?.uid
</script>

<template>
  <section class="reviews" aria-labelledby="reviews-title">
    <header class="reviews__head">
      <h2 id="reviews-title" class="reviews__title">{{ mine ? 'Yorumlarım' : 'Değerlendirmeler' }}</h2>
      <span v-if="reviews.length && !mine" class="reviews__avg"><BaseRating :value="average" :count="reviews.length" /></span>
    </header>

    <form v-if="eventId && !mine" class="reviews__form" novalidate @submit.prevent="submit">
      <template v-if="auth.user">
        <div class="reviews__rating"><span>Puanınız</span><BaseRating :value="rating" :readonly="false" :size="24" @update:value="rating = $event" /></div>
        <FormField label="Yorumunuz" :error="formError" v-slot="{ id, invalid }"><BaseTextarea :id="id" v-model="comment" :rows="3" :invalid="invalid" /></FormField>
        <BaseButton type="submit" :loading="saving">Gönder</BaseButton>
      </template>
      <BaseButton v-else variant="outline" @click="ui.openModal('login')">Yorum yazmak için giriş yapın</BaseButton>
    </form>

    <div v-if="loading" aria-busy="true"><BaseSkeleton v-for="n in 3" :key="n" height="64px" class="reviews__skel" /></div>
    <EmptyState v-else-if="!reviews.length" icon="star" title="Henüz yorum yok" :message="mine ? 'Katıldığınız etkinlikleri değerlendirin.' : 'İlk yorumu siz yazın.'" />
    <ReviewItem v-for="r in reviews" v-else :key="r.id" :review="r" :can-delete="canDelete(r)" @delete="remove" />
  </section>
</template>

<style scoped>
.reviews__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.reviews__title { margin: 0; font-size: 1.375rem; }
.reviews__form { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; margin: 16px 0; padding: 16px; background: var(--color-surface); border-radius: var(--radius-lg); }
.reviews__form :deep(.field) { width: 100%; }
.reviews__rating { display: grid; gap: 4px; justify-items: start; }
.reviews__skel { margin-bottom: 8px; }
</style>
