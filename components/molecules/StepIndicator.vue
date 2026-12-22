<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

export interface Step { key: string; label: string }
const props = defineProps<{ steps: Step[]; current: string }>()
const currentIndex = computed(() => props.steps.findIndex((s) => s.key === props.current))
</script>

<template>
  <ol class="steps" aria-label="Ödeme adımları">
    <li
      v-for="(step, i) in steps"
      :key="step.key"
      class="step"
      :class="{ 'step--done': i < currentIndex, 'step--current': i === currentIndex }"
      :aria-current="i === currentIndex ? 'step' : undefined"
    >
      <span class="step__dot"><BaseIcon v-if="i < currentIndex" name="check" :size="14" /><template v-else>{{ i + 1 }}</template></span>
      <span class="step__label">{{ step.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.steps { display: flex; gap: 8px; margin: 0; padding: 0; list-style: none; }
.step { display: flex; flex: 1; align-items: center; gap: 8px; color: var(--color-muted); font-size: 0.875rem; }
.step:not(:last-child)::after { content: ''; flex: 1; height: 2px; background: var(--color-border); }
.step--done:not(:last-child)::after { background: var(--color-primary); }
.step__dot { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; flex: none; border-radius: 50%; border: 2px solid var(--color-border); font-weight: 700; font-size: 0.8125rem; }
.step--current { color: var(--color-text); font-weight: 600; }
.step--current .step__dot { border-color: var(--color-primary); color: var(--color-primary); }
.step--done .step__dot { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
@media (max-width: 560px) { .step__label { display: none; } .step--current .step__label { display: inline; } }
</style>
