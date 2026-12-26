import { ref } from 'vue'

export interface ToastItem {
  id: number
  type: 'success' | 'error' | 'info'
  message: string
}

const toasts = ref<ToastItem[]>([])
let nextId = 1

export function useToast() {
  const removeToast = (id: number) => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  const pushToast = (type: ToastItem['type'], message: string, durationMs = 4000) => {
    const id = nextId++
    toasts.value.push({ id, type, message })
    // Keep at most 3 toasts on screen
    if (toasts.value.length > 3) {
      toasts.value.shift()
    }
    if (import.meta.client && durationMs > 0) {
      setTimeout(() => removeToast(id), durationMs)
    }
    return id
  }

  const showSuccess = (message: string) => pushToast('success', message, 3500)
  const showError = (message: string) => pushToast('error', message, 6500)
  const showInfo = (message: string) => pushToast('info', message, 3500)

  return {
    toasts,
    removeToast,
    showSuccess,
    showError,
    showInfo
  }
}
