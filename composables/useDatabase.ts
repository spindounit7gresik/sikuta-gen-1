import { ref } from 'vue'

const isConfigured = ref(false)
const isConnected = ref(false)
const statusMessage = ref('Memeriksa koneksi database Neon...')
const isChecking = ref(false)
const hasCheckedOnce = ref(false)

export const useDatabase = () => {
  const checkConnection = async (force = false) => {
    if (hasCheckedOnce.value && !force) {
      return { configured: isConfigured.value, connected: isConnected.value }
    }

    isChecking.value = true
    try {
      const res = await $fetch<{
        configured: boolean
        connected: boolean
        provider: string
        message: string
      }>('/api/health')

      isConfigured.value = Boolean(res?.configured)
      isConnected.value = Boolean(res?.connected)
      statusMessage.value = res?.message || 'Status database diperbarui.'
    } catch (err: any) {
      isConfigured.value = false
      isConnected.value = false
      statusMessage.value = err?.message || 'Berjalan dalam mode lokal (offline).'
    } finally {
      isChecking.value = false
      hasCheckedOnce.value = true
    }

    return { configured: isConfigured.value, connected: isConnected.value }
  }

  return {
    isConfigured,
    isConnected,
    statusMessage,
    isChecking,
    checkConnection
  }
}
