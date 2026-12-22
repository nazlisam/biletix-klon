import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DrawerName, ModalName, ToastMessage } from '~/types'

export const useUiStore = defineStore('ui', () => {
  const modal = ref<ModalName>(null)
  const modalPayload = ref<Record<string, unknown> | null>(null)
  const drawer = ref<DrawerName>(null)
  const toasts = ref<ToastMessage[]>([])

  function openModal(name: Exclude<ModalName, null>, payload: Record<string, unknown> | null = null) {
    modal.value = name
    modalPayload.value = payload
  }
  function closeModal() {
    modal.value = null
    modalPayload.value = null
  }
  function openDrawer(name: Exclude<DrawerName, null>) {
    drawer.value = name
  }
  function closeDrawer() {
    drawer.value = null
  }

  function pushToast(type: ToastMessage['type'], message: string, duration = 3500) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    toasts.value.push({ id, type, message, duration })
    if (import.meta.client && duration > 0) setTimeout(() => removeToast(id), duration)
    return id
  }
  function removeToast(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return { modal, modalPayload, drawer, toasts, openModal, closeModal, openDrawer, closeDrawer, pushToast, removeToast }
})
