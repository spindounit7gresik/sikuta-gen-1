interface OutboxStatus {
  ok: boolean
  pendingCount: number
  errorCount: number
  doneTodayCount: number
  lastProcessedWib: string | null
  lastError: string | null
}

/**
 * Server-managed Outbox Monitor (`public.sheets_outbox` in Neon).
 * All Google Sheets & Kartu Stok writes are now queued server-side inside Neon
 * and pulled every 1 minute by Google Apps Script — operators NEVER have to wait,
 * see red error pills, or click "Retry" in their browser!
 */
export const useSheetsQueue = () => {
  const outboxStatus = useState<OutboxStatus>('sikuta_outbox_status', () => ({
    ok: true,
    pendingCount: 0,
    errorCount: 0,
    doneTodayCount: 0,
    lastProcessedWib: null,
    lastError: null
  }))
  const isCheckingStatus = useState<boolean>('sikuta_outbox_checking', () => false)

  const refreshOutboxStatus = async () => {
    if (!import.meta.client || isCheckingStatus.value) return outboxStatus.value
    isCheckingStatus.value = true
    try {
      const res = await $fetch<OutboxStatus>('/api/outbox/status')
      if (res) {
        outboxStatus.value = res
      }
    } catch {} finally {
      isCheckingStatus.value = false
    }
    return outboxStatus.value
  }

  const retryServerOutboxErrors = async () => {
    if (!import.meta.client) return
    try {
      await $fetch('/api/outbox/retry', { method: 'POST' })
      await refreshOutboxStatus()
    } catch {}
  }

  // Legacy no-op helpers kept for compatibility while cleaning up any leftover browser storage
  const enqueueSheetsPush = (_payload?: Record<string, any> | null, _label?: string) => {}

  const resumeSheetsQueue = () => {
    if (!import.meta.client) return
    try {
      localStorage.removeItem('sikuta_sheets_queue_v1')
      localStorage.removeItem('sikuta_sheets_failed_v1')
    } catch {}
  }

  return {
    outboxStatus,
    isCheckingStatus,
    refreshOutboxStatus,
    retryServerOutboxErrors,
    enqueueSheetsPush,
    resumeSheetsQueue
  }
}
