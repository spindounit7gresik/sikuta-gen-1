import { useToast } from './useToast'

export interface FailedOutboxItem {
  id: number
  action: string
  sku: string
  gudang: string
  blok: string
  notes: string
  lastError: string
  createdAtWib: string
}

interface OutboxStatus {
  ok: boolean
  pendingCount: number
  errorCount: number
  doneTodayCount: number
  lastProcessedWib: string | null
  lastError: string | null
  failedItems?: FailedOutboxItem[]
}

/**
 * Server-managed Outbox Monitor (`public.sheets_outbox` in Neon).
 * All Google Sheets & Kartu Stok writes are queued server-side inside Neon
 * and pulled every 1 minute by Google Apps Script.
 */
export const useSheetsQueue = () => {
  const { showSuccess, showError } = useToast()

  const outboxStatus = useState<OutboxStatus>('sikuta_outbox_status', () => ({
    ok: true,
    pendingCount: 0,
    errorCount: 0,
    doneTodayCount: 0,
    lastProcessedWib: null,
    lastError: null,
    failedItems: []
  }))
  const isCheckingStatus = useState<boolean>('sikuta_outbox_checking', () => false)
  const isRetryingOutbox = useState<boolean>('sikuta_outbox_retrying', () => false)
  const showFailedPopup = useState<boolean>('sikuta_outbox_failed_popup', () => false)
  const lastPopupErrorSig = useState<string>('sikuta_outbox_last_err_sig', () => '')

  const refreshOutboxStatus = async (options?: { showFeedback?: boolean; openPopupOnError?: boolean }) => {
    if (!import.meta.client || isCheckingStatus.value) return outboxStatus.value
    isCheckingStatus.value = true
    try {
      const res = await $fetch<OutboxStatus>('/api/outbox/status')
      if (res) {
        outboxStatus.value = {
          ...res,
          failedItems: Array.isArray(res.failedItems) ? res.failedItems : []
        }

        if (res.errorCount > 0) {
          const sig = `${res.errorCount}:${res.lastError || ''}:${res.failedItems?.[0]?.id || 0}`
          if (options?.showFeedback || options?.openPopupOnError || sig !== lastPopupErrorSig.value) {
            lastPopupErrorSig.value = sig
            showFailedPopup.value = true
          }
        } else if (options?.showFeedback) {
          if (res.pendingCount > 0) {
            showSuccess(`Cek selesai: ${res.pendingCount} data sedang antre ke Google Sheets (otomatis ≤ 1 menit).`)
          } else {
            showSuccess('Cek selesai: Semua data sudah terkirim ke Google Sheets & Kartu Stok (0 antrean)!')
          }
        }
      }
    } catch {
      if (options?.showFeedback) {
        showError('Gagal memeriksa status antrean Google Sheets.')
      }
    } finally {
      isCheckingStatus.value = false
    }
    return outboxStatus.value
  }

  const retryServerOutboxErrors = async () => {
    if (!import.meta.client || isRetryingOutbox.value) return
    isRetryingOutbox.value = true
    try {
      await $fetch('/api/outbox/retry', { method: 'POST' })
      showFailedPopup.value = false
      lastPopupErrorSig.value = ''
      await refreshOutboxStatus()
      showSuccess('Data gagal sudah dimasukkan ulang ke antrean Google Sheets (otomatis diproses ≤ 1 menit)!')
    } catch {
      showError('Gagal memasukkan ulang antrean ke Google Sheets.')
    } finally {
      isRetryingOutbox.value = false
    }
  }

  const dismissFailedPopup = () => {
    showFailedPopup.value = false
  }

  // Legacy no-op helpers kept for compatibility while cleaning up any leftover browser storage
  const enqueueSheetsPush = (_payload?: Record<string, any> | null, _label?: string) => {}

  const resumeSheetsQueue = () => {
    if (!import.meta.client) return
    try {
      localStorage.removeItem('sikuta_sheets_queue_v1')
      localStorage.removeItem('sikuta_sheets_failed_v1')
    } catch {}
    // Cek sekali saat aplikasi dibuka: jika memang ada antrean gagal, langsung munculkan pop-up peringatan
    void refreshOutboxStatus({ openPopupOnError: true })
  }

  return {
    outboxStatus,
    isCheckingStatus,
    isRetryingOutbox,
    showFailedPopup,
    refreshOutboxStatus,
    retryServerOutboxErrors,
    dismissFailedPopup,
    enqueueSheetsPush,
    resumeSheetsQueue
  }
}
