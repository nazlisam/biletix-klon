<script setup lang="ts">
import { computed, watch } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import EventMeta from '~/components/molecules/EventMeta.vue'
import { useEventPreview } from '~/composables/useEventPreview'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
const open = computed(() => ui.modal === 'quick-preview')
const eventId = computed(() => (ui.modalPayload?.eventId as string | undefined) ?? '')

const { event, loading, failed, load } = useEventPreview()

watch([open, eventId], ([isOpen, id]) => { if (isOpen) void load(id) }, { immediate: true })
const nextDate = computed(() => event.value?.sessions.map((s) => s.startsAt).sort()[0])
</script>

<template>
  <BaseOverlay :open="open" @close="ui.closeModal()">
    <div class="modal" role="dialog" aria-modal="true" aria-label="Hızlı önizleme">
      <BaseButton class="modal__close" variant="ghost" size="sm" aria-label="Kapat" @click="ui.closeModal()"><BaseIcon name="close" /></BaseButton>

      <div v-if="loading" class="modal__body" aria-busy="true">
        <BaseSkeleton height="320px" /><div class="modal__info"><BaseSkeleton height="1.5rem" /><BaseSkeleton width="70%" /><BaseSkeleton width="50%" /></div>
      </div>
      <ErrorState v-else-if="failed" @retry="load(eventId)" />
      <div v-else-if="event" class="modal__body">
        <BaseImage :src="event.imageUrl" :alt="event.title" ratio="3 / 4" />
        <div class="modal__info">
          <h2 class="modal__title">{{ event.title }}</h2>
          <BaseRating :value="event.rating" :count="event.reviewCount" />
          <EventMeta :date="nextDate" :city="event.city" />
          <p class="modal__desc">{{ event.description }}</p>
          <p class="modal__price"><span>Başlangıç</span> <BasePrice :amount="event.minPrice" size="lg" /></p>
          <BaseButton :to="`/event/${event.id}`" block @click="ui.closeModal()">Etkinlik detayı</BaseButton>
        </div>
      </div>
    </div>
  </BaseOverlay>
</template>

<style scoped>
.modal { position: relative; width: min(720px, calc(100% - 32px)); max-height: calc(100% - 32px); overflow-y: auto; padding: 20px; background: var(--color-bg); border-radius: var(--radius-lg); box-shadow: var(--shadow); }
.modal__close { position: absolute; right: 8px; top: 8px; z-index: 2; }
.modal__body { display: grid; grid-template-columns: 240px 1fr; gap: 20px; }
.modal__info { display: flex; flex-direction: column; gap: 10px; }
.modal__title { margin: 0; font-size: 1.375rem; }
.modal__desc { margin: 0; color: var(--color-muted); }
.modal__price { display: flex; align-items: baseline; gap: 8px; margin: auto 0 0; }
.modal__price span { color: var(--color-muted); font-size: 0.875rem; }
@media (max-width: 600px) { .modal__body { grid-template-columns: 1fr; } }
</style>
