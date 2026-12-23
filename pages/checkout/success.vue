<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import { generatePnr } from '~/utils/pnr'
import type { Order } from '~/types'

definePageMeta({
  layout: 'checkout',
  checkoutStep: 'confirmation',
})

const route = useRoute()
const { fetchOne } = useOrders()

const orderId = computed(() => String(route.query.id ?? '').trim())
const savedOrder = ref<Order | null>(null)
const copied = ref(false)

onMounted(async () => {
  if (!orderId.value) return
  try {
    savedOrder.value = await fetchOne(orderId.value)
  } catch {
    savedOrder.value = null
  }
})

const pnrCode = computed(() => savedOrder.value?.pnr || generatePnr(orderId.value))

async function copyPnr() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(pnrCode.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

const detailTo = computed(() =>
  orderId.value ? `/account/orders/${encodeURIComponent(orderId.value)}` : '/account?tab=orders',
)
</script>

<template>
  <section class="success-card">
    <div class="success-card__badge">E-Bilet Hazır</div>
    <h1 class="success-card__title">Biletleriniz oluşturuldu 🎉</h1>
    <p class="success-card__sub">
      Giriş ve gişe işlemleri için aşağıdaki PNR kodunu kullanabilirsiniz.
    </p>

    <div class="pnr-box">
      <div>
        <span class="pnr-box__label">Bilet PNR</span>
        <strong class="pnr-box__code">{{ pnrCode }}</strong>
      </div>
      <button type="button" class="pnr-box__copy" @click="copyPnr">
        {{ copied ? 'Kopyalandı' : 'Kopyala' }}
      </button>
    </div>

    <p v-if="orderId" class="success-card__ref">
      Sipariş referansı: <code>{{ orderId }}</code>
    </p>

    <div class="success-card__actions">
      <BaseButton :to="detailTo">Sipariş detayı</BaseButton>
      <BaseButton variant="outline" to="/">Ana sayfa</BaseButton>
    </div>
  </section>
</template>

<style scoped>
.success-card {
  max-width: 560px;
  margin: 24px auto;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 36px 32px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

.success-card__badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: #e8f1ff;
  color: #0057d9;
  font-size: 0.8rem;
  font-weight: 700;
  margin-bottom: 12px;
}

.success-card__title {
  margin: 0;
  font-size: 2rem;
  line-height: 1.2;
  color: #111827;
}

.success-card__sub {
  margin: 10px 0 0;
  color: #4b5563;
  font-size: 0.98rem;
}

.pnr-box {
  margin-top: 24px;
  padding: 18px 20px;
  border-radius: 12px;
  border: 1.5px dashed #0057d9;
  background: #f4f8ff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.pnr-box__label {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #0057d9;
}

.pnr-box__code {
  display: block;
  margin-top: 4px;
  font-size: 1.65rem;
  letter-spacing: 0.12em;
  color: #0f172a;
}

.pnr-box__copy {
  border: 1px solid #0057d9;
  background: #fff;
  color: #0057d9;
  border-radius: 8px;
  padding: 9px 14px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.pnr-box__copy:hover {
  background: #0057d9;
  color: #fff;
}

.success-card__ref {
  margin: 14px 0 0;
  font-size: 0.85rem;
  color: #6b7280;
}

.success-card__actions {
  margin-top: 26px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>