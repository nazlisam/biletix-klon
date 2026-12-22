<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import type { SearchSuggestion } from '~/types'

const props = withDefaults(defineProps<{ suggestions?: SearchSuggestion[]; placeholder?: string }>(), {
  suggestions: () => [],
  placeholder: 'Etkinlik, sanatçı veya mekan ara'
})
const emit = defineEmits<{ submit: [query: string]; select: [suggestion: SearchSuggestion] }>()
const model = defineModel<string>({ default: '' })

const uid = useId()
const open = ref(false)
const active = ref(-1)
const showList = computed(() => open.value && props.suggestions.length > 0)
const TYPE_LABEL: Record<SearchSuggestion['type'], string> = { event: 'Etkinlik', artist: 'Sanatçı', venue: 'Mekan', category: 'Kategori' }

function submit() {
  const q = model.value.trim()
  if (!q) return
  open.value = false
  emit('submit', q)
}
function choose(s: SearchSuggestion) {
  open.value = false
  active.value = -1
  emit('select', s)
}
function onKeydown(e: KeyboardEvent) {
  const n = props.suggestions.length
  if (e.key === 'ArrowDown' && n) { e.preventDefault(); open.value = true; active.value = (active.value + 1) % n }
  else if (e.key === 'ArrowUp' && n) { e.preventDefault(); active.value = (active.value - 1 + n) % n }
  else if (e.key === 'Escape') { open.value = false; active.value = -1 }
  else if (e.key === 'Enter' && showList.value && active.value >= 0) { e.preventDefault(); choose(props.suggestions[active.value]) }
}
</script>

<template>
  <form class="search" role="search" @submit.prevent="submit">
    <div class="search__box">
      <BaseIcon name="search" :size="18" class="search__icon" />
      <BaseInput
        v-model="model"
        class="search__input"
        type="search"
        autocomplete="off"
        :placeholder="placeholder"
        role="combobox"
        aria-label="Ara"
        aria-autocomplete="list"
        :aria-expanded="showList"
        :aria-controls="`${uid}-list`"
        :aria-activedescendant="active >= 0 ? `${uid}-opt-${active}` : undefined"
        @focus="open = true"
        @blur="open = false"
        @input="open = true; active = -1"
        @keydown="onKeydown"
      />
      <ul v-if="showList" :id="`${uid}-list`" class="search__list" role="listbox">
        <li
          v-for="(s, i) in suggestions"
          :id="`${uid}-opt-${i}`"
          :key="`${s.type}-${s.linkTo}`"
          role="option"
          class="search__opt"
          :class="{ 'search__opt--active': i === active }"
          :aria-selected="i === active"
          @mousedown.prevent="choose(s)"
        >
          <span>{{ s.label }}</span><BaseBadge>{{ TYPE_LABEL[s.type] }}</BaseBadge>
        </li>
      </ul>
    </div>
    <BaseButton type="submit" aria-label="Ara"><BaseIcon name="search" :size="18" /></BaseButton>
  </form>
</template>

<style scoped>
.search { display: flex; gap: 8px; width: 100%; }
.search__box { position: relative; flex: 1; }
.search__icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-muted); pointer-events: none; }
.search__input { padding-left: 38px; }
.search__list { position: absolute; z-index: 50; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 4px; list-style: none; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); box-shadow: var(--shadow); }
.search__opt { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: var(--radius-sm); cursor: pointer; }
.search__opt:hover, .search__opt--active { background: var(--color-primary-soft); }
</style>
