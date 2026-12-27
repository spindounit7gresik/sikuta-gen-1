interface SheetsQueueJob {
  id: string
  label: string
  payload: Record<string, any>
  attempts: number
}

const STORAGE_KEY = 'sikuta_sheets_queue_v1'
let workerRunning = false

export const useSheetsQueue = () => {
  const queue = useState<SheetsQueueJob[]>('sikuta_sheets_queue', () => [])
  const isPushing = useState<boolean>('sikuta_sheets_pushing', () => false)

  const pendingCount = computed(() => queue.value.length)

  const persistQueue = () => {
    if (!import.meta.client) return
    try {
      if (queue.value.length === 0) {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(queue.value))
      }
    } catch {}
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
            // Only retry idempotent actions (DELETE/EDIT/OPNAME); never retry TRANSACTION on timeout to prevent duplicate rows
            const isInsertAction = job.payload?.action === 'TRANSACTION'
            job.attempts += 1
            if (isInsertAction || job.attempts >= 3) {
              console.warn('Sheets queue job finished/dropped:', job.label, res?.error)
              queue.value.shift()
              persistQueue()
            } else {
              persistQueue()
              await new Promise(r => setTimeout(r, 2000))
            }
          }
        } catch (err) {
          const isInsertAction = job.payload?.action === 'TRANSACTION'
          job.attempts += 1
          if (isInsertAction || job.attempts >= 3) {
            console.warn('Sheets queue job failed:', job.label, err)
            queue.value.shift()
            persistQueue()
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
    } catch {}
    if (queue.value.length > 0) {
      void processQueue()
    }
  }

  return {
    queue,
    isPushing,
    pendingCount,
    enqueueSheetsPush,
    resumeSheetsQueue
  }
}
