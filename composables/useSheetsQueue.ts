interface SheetsQueueJob {
  id: string
  label: string
  payload: Record<string, any>
  attempts: number
  lastError?: string
}

const STORAGE_KEY = 'sikuta_sheets_queue_v1'
const FAILED_STORAGE_KEY = 'sikuta_sheets_failed_v1'
let workerRunning = false

export const useSheetsQueue = () => {
  const queue = useState<SheetsQueueJob[]>('sikuta_sheets_queue', () => [])
  const failedJobs = useState<SheetsQueueJob[]>('sikuta_sheets_failed', () => [])
  const isPushing = useState<boolean>('sikuta_sheets_pushing', () => false)

  const pendingCount = computed(() => queue.value.length)
  const failedCount = computed(() => failedJobs.value.length)

  const persistQueue = () => {
    if (!import.meta.client) return
    try {
      if (queue.value.length === 0) {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(queue.value))
      }
      if (failedJobs.value.length === 0) {
        localStorage.removeItem(FAILED_STORAGE_KEY)
      } else {
        localStorage.setItem(FAILED_STORAGE_KEY, JSON.stringify(failedJobs.value))
      }
    } catch {}
  }

  const moveJobToFailed = (job: SheetsQueueJob, reason: string) => {
    queue.value.shift()
    failedJobs.value.push({
      ...job,
      lastError: reason
    })
    persistQueue()
  }

  const processQueue = async () => {
    if (!import.meta.client || workerRunning) return
    workerRunning = true
    isPushing.value = true

    try {
      while (queue.value.length > 0) {
        const job = queue.value[0]
        if (!job) break

        try {
          const res = await $fetch<{ ok?: boolean; skipped?: boolean; error?: string }>('/api/sheets/push', {
            method: 'POST',
            body: job.payload
          })

          if (res?.ok || res?.skipped) {
            queue.value.shift()
            persistQueue()
          } else {
            // Only retry idempotent actions (DELETE/EDIT/OPNAME); never auto-retry TRANSACTION to prevent duplicate rows
            const isInsertAction = job.payload?.action === 'TRANSACTION'
            job.attempts += 1
            if (isInsertAction || job.attempts >= 3) {
              const reason = String(res?.error || 'Gagal mengirim ke Google Sheets')
              console.warn('Sheets queue job moved to failed:', job.label, reason)
              moveJobToFailed(job, reason)
            } else {
              persistQueue()
              await new Promise(r => setTimeout(r, 2000))
            }
          }
        } catch (err: any) {
          const isInsertAction = job.payload?.action === 'TRANSACTION'
          job.attempts += 1
          if (isInsertAction || job.attempts >= 3) {
            const reason = String(err?.data?.statusMessage || err?.message || 'Koneksi terputus')
            console.warn('Sheets queue job failed:', job.label, reason)
            moveJobToFailed(job, reason)
          } else {
            persistQueue()
            await new Promise(r => setTimeout(r, 2000))
          }
        }
      }
    } finally {
      workerRunning = false
      isPushing.value = false
    }
  }

  const enqueueSheetsPush = (payload: Record<string, any> | null | undefined, label = 'Sinkron Sheets') => {
    if (!import.meta.client || !payload || !payload.action) return
    queue.value.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      label,
      payload,
      attempts: 0
    })
    persistQueue()
    void processQueue()
  }

  const retryFailedJobs = () => {
    if (!import.meta.client || failedJobs.value.length === 0) return
    const toRetry = failedJobs.value.map(j => ({ ...j, attempts: 0, lastError: undefined }))
    failedJobs.value = []
    queue.value.push(...toRetry)
    persistQueue()
    void processQueue()
  }

  const dismissFailedJobs = () => {
    failedJobs.value = []
    persistQueue()
  }

  const resumeSheetsQueue = () => {
    if (!import.meta.client) return
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && queue.value.length === 0) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          queue.value = parsed
        }
      }
      const savedFailed = localStorage.getItem(FAILED_STORAGE_KEY)
      if (savedFailed && failedJobs.value.length === 0) {
        const parsedFailed = JSON.parse(savedFailed)
        if (Array.isArray(parsedFailed) && parsedFailed.length > 0) {
          failedJobs.value = parsedFailed
        }
      }
    } catch {}
    if (queue.value.length > 0) {
      void processQueue()
    }
  }

  return {
    queue,
    failedJobs,
    isPushing,
    pendingCount,
    failedCount,
    enqueueSheetsPush,
    retryFailedJobs,
    dismissFailedJobs,
    resumeSheetsQueue
  }
}
