import { ref, computed } from 'vue'
import type {
  InventoryItem,
  Warehouse,
  Category,
  Supplier,
  StockTransaction,
  StockOpname
} from '~/types/inventory'
import { useDatabase } from './useDatabase'
import { useToast } from './useToast'
import { useMasterData } from './useMasterData'
import { useSheetsQueue } from './useSheetsQueue'

// STATE STORAGE (Kosong secara default — diisi dari Neon PostgreSQL)
const warehouses = ref<Warehouse[]>([])
const categories = ref<Category[]>([])
const suppliers = ref<Supplier[]>([])
const items = ref<InventoryItem[]>([])
const transactions = ref<StockTransaction[]>([])
const opnames = ref<StockOpname[]>([])
const isLoaded = ref(false)
const isSyncing = ref(false)
const lastSyncedAt = ref<string>('')

let autoSyncStarted = false
let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null
let activeSyncPromise: Promise<void> | null = null

const SCHEMA_STORAGE_KEY = 'sikuta_schema_version'
const VERSION_STORAGE_KEY = 'sikuta_last_version'
const CURRENT_SCHEMA_VERSION = 'v2-sikuta-real'
const VERSION_CHECK_COOLDOWN_MS = 5 * 60 * 1000 // 5 menit agar Neon sempat auto-suspend (hemat CU-hrs!)

function extractErrorMessage(err: any, fallback: string): string {
  return (
    err?.data?.statusMessage ||
    err?.data?.message ||
    err?.statusMessage ||
    err?.message ||
    fallback
  )
}

export const useWarehouse = () => {
  const { isConnected, checkConnection } = useDatabase()
  const { showSuccess, showError, showInfo } = useToast()

  const persistLocal = (versionTag?: string) => {
    if (import.meta.client) {
      try {
        localStorage.setItem('sikuta_items', JSON.stringify(items.value))
        localStorage.setItem('sikuta_transactions', JSON.stringify(transactions.value))
        localStorage.setItem('sikuta_opnames', JSON.stringify(opnames.value))
        localStorage.setItem('sikuta_warehouses', JSON.stringify(warehouses.value))
        if (versionTag) {
          localStorage.setItem(VERSION_STORAGE_KEY, versionTag)
        }
      } catch {}
    }
  }

  // Initialize and load (force=true for manual refresh/auto-sync; silent=true suppresses toast)
  const initStore = async (force = false, silent = false) => {
    if (isLoaded.value && !force) return
    if (activeSyncPromise) return activeSyncPromise

    const run = async () => {
      // Purge any legacy v1 dummy/test localStorage cache automatically
      if (import.meta.client) {
        const savedVer = localStorage.getItem(SCHEMA_STORAGE_KEY)
        if (savedVer !== CURRENT_SCHEMA_VERSION) {
          localStorage.removeItem('sikuta_items')
          localStorage.removeItem('sikuta_transactions')
          localStorage.removeItem('sikuta_opname_rows')
          localStorage.removeItem('sikuta_opnames')
          localStorage.removeItem('sikuta_warehouses')
          localStorage.removeItem(VERSION_STORAGE_KEY)
          localStorage.setItem(SCHEMA_STORAGE_KEY, CURRENT_SCHEMA_VERSION)
          items.value = []
          transactions.value = []
          opnames.value = []
        }
      }

      // Load localStorage cache on initial boot
      let hasWarmCache = false
      let cachedVersion = ''
      if (import.meta.client && !isLoaded.value) {
        try {
          const localItems = localStorage.getItem('sikuta_items')
          const localTransactions = localStorage.getItem('sikuta_transactions')
          const localOpnames = localStorage.getItem('sikuta_opnames')
          const localWarehouses = localStorage.getItem('sikuta_warehouses')
          cachedVersion = localStorage.getItem(VERSION_STORAGE_KEY) || ''
          if (localItems) items.value = JSON.parse(localItems)
          if (localTransactions) transactions.value = JSON.parse(localTransactions)
          if (localOpnames) opnames.value = JSON.parse(localOpnames)
          if (localWarehouses) warehouses.value = JSON.parse(localWarehouses)
          hasWarmCache = items.value.length > 0 && Boolean(cachedVersion)
        } catch (e) {
          console.error(e)
        }
      }

      // HEMAT KUOTA NETWORK NEON:
      // Jika cache lokal masih hangat & bukan force-sync, cek versi (~100 byte) dulu.
      // Jika tidak ada perubahan di Neon -> SKIP download 1.1 MB (/api/warehouse/init)!
      try {
        isSyncing.value = true
        let latestVersion = ''
        if (!force && hasWarmCache) {
          try {
            const vRes = await $fetch<{ v?: string }>('/api/warehouse/version')
            latestVersion = String(vRes?.v || '')
            if (latestVersion && latestVersion === cachedVersion) {
              lastKnownVersion = latestVersion
              lastVersionCheckTs = Date.now()
              lastSyncedAt.value = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              return
            }
          } catch {
            // Fall through to full init if version check fails
          }
        }

        const res = await $fetch<{
          configured: boolean
          warehouses: Warehouse[]
          categories: Category[]
          suppliers: Supplier[]
          items: InventoryItem[]
          transactions: StockTransaction[]
          opnames?: any[]
        }>('/api/warehouse/init')

        if (res?.configured !== false) {
          if (res?.items) items.value = res.items
          if (res?.warehouses) warehouses.value = res.warehouses
          if (res?.categories) categories.value = res.categories
          if (res?.suppliers) suppliers.value = res.suppliers
          if (res?.transactions) transactions.value = res.transactions
          if (res?.opnames) opnames.value = res.opnames as any

          if (!latestVersion) {
            try {
              const vRes = await $fetch<{ v?: string }>('/api/warehouse/version')
              latestVersion = String(vRes?.v || '')
            } catch {}
          }
          if (latestVersion) {
            lastKnownVersion = latestVersion
            lastVersionCheckTs = Date.now()
          }
          persistLocal(latestVersion || undefined)
          lastSyncedAt.value = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

          if (force && !silent) {
            showSuccess('Data berhasil diperbarui dari database Neon!')
          }
        } else if (force && !silent) {
          showError('Database Neon belum terhubung. Cek DATABASE_URL.')
        }
      } catch (err: any) {
        const msg = extractErrorMessage(err, 'Gagal mengambil data dari server')
        console.warn('Neon fetch notice, running in memory/localStorage fallback:', err)
        if (force && !silent) {
          showError(`Gagal sinkronisasi: ${msg}`)
        }
      } finally {
        isSyncing.value = false
        isLoaded.value = true
      }
    }

    activeSyncPromise = run().finally(() => {
      activeSyncPromise = null
    })
    return activeSyncPromise
  }

  // Debounced silent sync after any write so multiple chained writes trigger 1 clean Neon refresh
  const scheduleSilentSync = (delayMs = 500) => {
    if (!import.meta.client) return
    if (syncDebounceTimer) clearTimeout(syncDebounceTimer)
    syncDebounceTimer = setTimeout(() => {
      syncDebounceTimer = null
      initStore(true, true)
    }, delayMs)
  }

  let activeSheetsSyncPromise: Promise<any> | null = null
  let lastSheetsSyncTs = 0

  // 2-Way Sync: pulls latest changes from Google Sheets (AppSheet lama / manual edits) -> Neon -> UI
  /**
   * 1-Way Neon Primary Refresh (`↻` button & mobile pull-to-refresh):
   * Refreshes directly from Neon PostgreSQL (~200ms) across operators — NEVER overwrites
   * Neon with stale Google Sheets rows so deleted/edited data can NEVER bounce back!
   */
  const syncFromSheets = async (silent = false) => {
    if (!import.meta.client) return null
    const now = Date.now()
    if (silent && now - lastSheetsSyncTs < 30000) return null
    if (activeSheetsSyncPromise) return activeSheetsSyncPromise

    const run = async () => {
      isSyncing.value = true
      try {
        lastSheetsSyncTs = Date.now()

        // 1. Sinkronkan & rapikan database Neon (rekalkulasi stok vs history + retry antrean Sheets jika ada)
        let dbSync: {
          ok?: boolean
          reconciledRows?: number
          retriedOutbox?: number
          pendingOutbox?: number
        } | null = null
        if (!silent) {
          try {
            dbSync = await $fetch('/api/warehouse/sync', { method: 'POST' })
          } catch {}
        }

        // 2. Sinkronkan seluruh tampilan Website (Inventaris, Dashboard, Master Data, Koneksi DB, & Status Sheets)
        const { checkConnection } = useDatabase()
        const { loadMasterData } = useMasterData()
        const { refreshOutboxStatus } = useSheetsQueue()

        await Promise.all([
          initStore(true, true),
          loadMasterData(true).catch(() => {}),
          checkConnection(true).catch(() => {}),
          refreshOutboxStatus().catch(() => {})
        ])

        if (import.meta.client) {
          window.dispatchEvent(new CustomEvent('sikuta:sheets-synced', { detail: { neonOnly: true, dbSync } }))
        }

        if (!silent) {
          const notes: string[] = []
          if (dbSync?.reconciledRows && dbSync.reconciledRows > 0) {
            notes.push(`${dbSync.reconciledRows} stok dirapikan`)
          }
          if (dbSync?.pendingOutbox && dbSync.pendingOutbox > 0) {
            notes.push(`${dbSync.pendingOutbox} antrean siap ke Sheets`)
          }
          const suffix = notes.length > 0 ? ` (${notes.join(', ')})` : ''
          showSuccess(`Website & Database berhasil disinkronkan!${suffix}`)
        }
        return { ok: true, dbSync }
      } catch (err: any) {
        if (!silent) {
          showError(err?.data?.statusMessage || 'Gagal menyinkronkan website & database.')
        }
        return null
      } finally {
        isSyncing.value = false
        activeSheetsSyncPromise = null
      }
    }

    activeSheetsSyncPromise = run()
    return activeSheetsSyncPromise
  }

  /**
   * Explicit 1x Admin Cut-Off Pull from Google Sheets -> Neon (inside `▾` menu only).
   */
  const runInitialCutoffFromSheets = async () => {
    if (!import.meta.client || isSyncing.value) return null
    isSyncing.value = true
    try {
      const res = await $fetch<{
        ok: boolean
        addedMuatan?: number
        updatedMuatan?: number
        deletedMuatan?: number
      }>('/api/sync/sheets', {
        method: 'POST',
        body: { manualCutoff: true }
      })
      await initStore(true, true)
      window.dispatchEvent(new CustomEvent('sikuta:sheets-synced', { detail: res }))
      showSuccess('Data awal dari Google Sheets berhasil disamakan 100% ke Neon!')
      return res
    } catch (err: any) {
      showError(err?.data?.statusMessage || 'Gagal menyamakan data awal dari Google Sheets.')
      return null
    } finally {
      isSyncing.value = false
    }
  }

  // Start hemat-kuota sync: 1x initial load + instant cross-tab sync + ultra-lightweight (~100 B)
  // version check when returning to the tab so updates from Sheets callback/other operators appear automatically!
  let lastKnownVersion = ''
  let lastVersionCheckTs = 0

  const checkServerVersionAndRefresh = async () => {
    if (!import.meta.client) return
    const now = Date.now()
    if (now - lastVersionCheckTs < VERSION_CHECK_COOLDOWN_MS) return
    lastVersionCheckTs = now
    try {
      const res = await $fetch<{ v?: string }>('/api/warehouse/version')
      const nextV = String(res?.v || '')
      if (!nextV) return
      if (lastKnownVersion && nextV !== lastKnownVersion) {
        lastKnownVersion = nextV
        await initStore(true, true)
        window.dispatchEvent(new CustomEvent('sikuta:sheets-synced', { detail: { auto: true } }))
      } else {
        lastKnownVersion = nextV
      }
    } catch {}
  }

  const startAutoSync = () => {
    if (!import.meta.client || autoSyncStarted) return
    autoSyncStarted = true

    // Initial load once on app open (uses version-first cache -> 0 KB Neon transfer if unchanged!)
    void initStore(false, true)

    // Hanya cek versi saat kembali ke tab setelah jeda minimal 5 menit (agar Neon bisa auto-suspend!)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void checkServerVersionAndRefresh()
      }
    })

    // Sync across open browser tabs instantly via localStorage (0 bytes Neon transfer!)
    window.addEventListener('storage', (e) => {
      if (e.key === 'sikuta_items' && e.newValue) {
        try {
          items.value = JSON.parse(e.newValue)
        } catch {}
      }
      if (e.key === 'sikuta_transactions' && e.newValue) {
        try {
          transactions.value = JSON.parse(e.newValue)
        } catch {}
      }
    })
  }

  // Ensure connection status is known before writing
  const ensureConnectedForWrite = async () => {
    if (isConnected.value) return true
    const health = await checkConnection()
    return Boolean(health.connected)
  }

  // --- ITEM ACTIONS ---
  const addItem = async (newItem: Omit<InventoryItem, 'id'>) => {
    const computedKey = `${newItem.sku}:${(newItem.gudang || 'A').toUpperCase()}:${(newItem.blok || 'A1').toUpperCase()}`
    const item: InventoryItem = {
      ...newItem,
      id: computedKey,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    const existingIdx = items.value.findIndex(i => i.id === computedKey)
    if (existingIdx !== -1) {
      items.value[existingIdx] = item
    } else {
      items.value.unshift(item)
    }
    persistLocal()

    const onlineDb = await ensureConnectedForWrite()
    if (onlineDb) {
      try {
        await $fetch('/api/items', { method: 'POST', body: item })
        showSuccess(`Barang "${item.name || item.sku}" sudah tersimpan ke Neon!`)
      } catch (e: any) {
        const msg = extractErrorMessage(e, 'Gagal menyimpan barang ke Neon PostgreSQL')
        console.error('Neon item insert error:', e)
        showError(`Error simpan barang: ${msg}`)
      }
    } else {
      showInfo(`Barang "${item.name || item.sku}" sudah tersimpan (mode lokal)`)
    }
    return item
  }

  const updateItem = async (id: string, updatedData: Partial<InventoryItem>) => {
    const idx = items.value.findIndex(i => i.id === id)
    if (idx !== -1) {
      items.value[idx] = {
        ...items.value[idx],
        ...updatedData,
        updated_at: new Date().toISOString()
      }
      persistLocal()

      const onlineDb = await ensureConnectedForWrite()
      if (onlineDb) {
        try {
          await $fetch(`/api/items/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            body: updatedData
          })
          showSuccess('Perubahan barang sudah tersimpan!')
        } catch (e: any) {
          const msg = extractErrorMessage(e, 'Gagal memperbarui barang di Neon')
          console.error('Neon item update error:', e)
          showError(`Error update barang: ${msg}`)
        }
      } else {
        showInfo('Perubahan barang sudah tersimpan (mode lokal)')
      }
    }
  }

  const deleteItem = async (id: string) => {
    items.value = items.value.filter(i => i.id !== id)
    persistLocal()

    const onlineDb = await ensureConnectedForWrite()
    if (onlineDb) {
      try {
        await $fetch(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' })
        showSuccess('Data barang berhasil dihapus!')
        scheduleSilentSync()
      } catch (e: any) {
        const msg = extractErrorMessage(e, 'Gagal menghapus barang di Neon')
        console.error('Neon item delete error:', e)
        showError(`Error hapus barang: ${msg}`)
      }
    } else {
      showInfo('Data barang berhasil dihapus (mode lokal)')
    }
  }

  // --- TRANSACTION ACTIONS ---
  const generateSikutaTrxId = () => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
    const hex = Math.random().toString(16).slice(2, 10).padEnd(8, '0')
    return `${stamp}-${hex}`
  }

  const addTransaction = async (trxData: Omit<StockTransaction, 'id' | 'transaction_number' | 'created_at'>) => {
    const trxNumber = `TRX-${trxData.transaction_type}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`

    const trx: StockTransaction = {
      ...trxData,
      id: generateSikutaTrxId(),
      transaction_number: trxNumber,
      created_at: new Date().toISOString()
    }

    // Apply stock adjustments optimistically
    if (trx.items && trx.items.length > 0) {
      trx.items.forEach(line => {
        const item = items.value.find(i => i.id === line.item_id)
        if (item) {
          if (trx.transaction_type === 'IN') {
            item.current_stock += Number(line.quantity)
          } else if (trx.transaction_type === 'OUT') {
            item.current_stock = Math.max(0, item.current_stock - Number(line.quantity))
          } else if (trx.transaction_type === 'ADJUSTMENT') {
            item.current_stock = Number(line.quantity)
          }
        }
      })
    }

    transactions.value.unshift(trx)
    persistLocal()

    const onlineDb = await ensureConnectedForWrite()
    if (onlineDb) {
      try {
        const res = await $fetch<{ sheetsPayload?: Record<string, any> }>('/api/transactions', { method: 'POST', body: trx })
        if (res?.sheetsPayload) {
          const { enqueueSheetsPush } = useSheetsQueue()
          enqueueSheetsPush(res.sheetsPayload, `Transaksi ${trx.transaction_type}`)
        }
        showSuccess(`Transaksi ${trx.transaction_type} tersimpan!`)
      } catch (e: any) {
        const msg = extractErrorMessage(e, 'Gagal mencatat transaksi ke Neon')
        console.error('Neon trx insert error:', e)
        showError(`Error transaksi: ${msg}`)
      }
    } else {
      showInfo(`Transaksi ${trx.transaction_type} sudah tersimpan (mode lokal)`)
    }

    return trx
  }

  // --- STATS COMPUTATIONS ---
  const totalSkuCount = computed(() => items.value.length)

  const totalInventoryValue = computed(() => {
    return items.value.reduce((acc, item) => acc + (item.current_stock * (item.unit_cost || 0)), 0)
  })

  const lowStockItems = computed(() => {
    return items.value.filter(item => item.current_stock <= item.min_stock)
  })

  const criticalStockCount = computed(() => lowStockItems.value.length)

  const recentTransactions = computed(() => {
    return transactions.value.slice(0, 5)
  })

  return {
    warehouses,
    categories,
    suppliers,
    items,
    transactions,
    opnames,
    isLoaded,
    isSyncing,
    lastSyncedAt,
    initStore,
    syncFromSheets,
    runInitialCutoffFromSheets,
    startAutoSync,
    scheduleSilentSync,
    addItem,
    updateItem,
    deleteItem,
    addTransaction,
    totalSkuCount,
    totalInventoryValue,
    lowStockItems,
    criticalStockCount,
    recentTransactions
  }
}
