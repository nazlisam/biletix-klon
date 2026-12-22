export function useToast() {
  const ui = useUiStore()
  return {
    success: (message: string, duration?: number) => ui.pushToast('success', message, duration),
    error: (message: string, duration?: number) => ui.pushToast('error', message, duration),
    info: (message: string, duration?: number) => ui.pushToast('info', message, duration),
    dismiss: ui.removeToast
  }
}
