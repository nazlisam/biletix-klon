<script setup lang="ts">
import { ref } from 'vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import menu from '~/utils/menu.json'

const open = ref('')
</script>

<template>
  <nav class="mega" aria-label="Kategoriler" @mouseleave="open = ''" @keydown.esc="open = ''">
    <ul class="container mega__bar">
      <li v-for="group in menu" :key="group.label" @mouseenter="open = group.label" @focusin="open = group.label">
        <NuxtLink :to="group.items.length ? `/category/${group.slug}` : '/search?q=Futbol'" class="mega__top" @click="open = ''">{{ group.label }}</NuxtLink>
        <div v-if="group.items.length" v-show="open === group.label" class="mega__panel container">
          <div class="mega__grid">
            <NuxtLink v-for="item in group.items" :key="item.name" :to="item.to" class="mega__card" @click="open = ''">
              <BaseImage :src="item.image" :alt="item.name" ratio="16 / 9" />
              <span>{{ item.name }}</span>
            </NuxtLink>
          </div>
          <NuxtLink :to="`/category/${group.slug}`" class="mega__all" @click="open = ''">Tüm {{ group.label }} etkinliklerini gör →</NuxtLink>
        </div>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.mega { position: relative; }
.mega__bar { display: flex; gap: 32px; margin: 0 auto; padding-block: 0; list-style: none; }
.mega__top { display: block; padding-block: 10px; font-weight: 700; color: #fff; }
.mega__panel { position: absolute; top: 100%; left: 0; right: 0; margin-inline: auto; padding: 24px; background: #fff; color: var(--color-text); box-shadow: var(--shadow); border-radius: 0 0 var(--radius) var(--radius); max-height: 70vh; overflow-y: auto; }
.mega__grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; }
.mega__card { box-shadow: var(--shadow); font-weight: 600; }
.mega__card span { display: block; padding: 10px 12px; }
.mega__all { display: block; text-align: right; margin-top: 16px; color: var(--color-primary); font-weight: 600; }
@media (max-width: 860px) { .mega { display: none; } }
</style>
