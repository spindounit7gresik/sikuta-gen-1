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

// STATE STORAGE (Kosong secara default — diisi dari Neon PostgreSQL atau input/import pengguna)
const warehouses = ref<Warehouse[]>([])
const categories = ref<Category[]>([])
const suppliers = ref<Supplier[]>([])
const items = ref<InventoryItem[]>([])
const transactions = ref<StockTransaction[]>([])
const opnames = ref<StockOpname[]>([])
const isLoaded = ref(false)
const isSyncing = ref(false)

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

const SCHEMA_STORAGE_KEY = 'sikuta_schema_version'
const CURRENT_SCHEMA_VERSION = 'v2-sikuta-real'

  // Initialize and load (pass force=true for Pull-to-Refresh or manual Sync button)
  const initStore = async (force = false) => {
    if (isLoaded.value && !force) return

    // Purge any legacy v1 dummy/test localStorage cache automatically
    if (import.meta.client) {
      const savedVer = localStorage.getItem(SCHEMA_STORAGE_KEY)
      if (savedVer !== CURRENT_SCHEMA_VERSION) {
        localStorage.removeItem('sikuta_items')
        localStorage.removeItem('sikuta_transactions')
        localStorage.removeItem('sikuta_opname_rows')
        localStorage.setItem(SCHEMA_STORAGE_KEY, CURRENT_SCHEMA_VERSION)
        items.value = []
        transactions.value = []
        opnames.value = []
      }
    }

    // Load localStorage fallback on initial boot
    if (import.meta.client && !isLoaded.value) {
      const localItems = localStorage.getItem('sikuta_items')
      if (localItems) {
        try {
          items.value = JSON.parse(localItems)
        } catch (e) {
          console.error(e)
        }
      }
      const localTransactions = localStorage.getItem('sikuta_transactions')
      if (localTransactions) {
        try {
          transactions.value = JSON.parse(localTransactions)
        } catch (e) {
          console.error(e)
        }
      }
    }

    // Check Neon PostgreSQL connection & fetch live data via Nuxt Server API
    try {
      isSyncing.value = true
      const health = await checkConnection()
      if (health.connected) {
        const res = await $fetch<{
          configured: boolean
          warehouses: Warehouse[]
          categories: Category[]
          suppliers: Supplier[]
          items: InventoryItem[]
          transactions: StockTransaction[]
          opnames?: any[]
        }>('/api/warehouse/init')

        if (res?.items) items.value = res.items
        if (res?.warehouses) warehouses.value = res.warehouses
        if (res?.categories) categories.value = res.categories
        if (res?.suppliers) suppliers.value = res.suppliers
        if (res?.transactions) transactions.value = res.transactions
        if (res?.opnames) opnames.value = res.opnames as any
        persistLocal()

        if (force) {
          showSuccess('Data berhasil diperbarui dari database Neon!')
        }
      } else if (force) {
        showError(`Database Neon belum terhubung: ${health.message || 'Cek DATABASE_URL'}`)
      }
    } catch (err: any) {
      const msg = extractErrorMessage(err, 'Gagal mengambil data dari server')
      console.warn('Neon fetch notice, running in memory/localStorage fallback:', err)
      if (force) {
        showError(`Gagal sinkronisasi: ${msg}`)
      }
    } finally {
      isSyncing.value = false
    }

    isLoaded.value = true
  }

  const persistLocal = () => {
    if (import.meta.client) {
      localStorage.setItem('sikuta_items', JSON.stringify(items.value))
      localStorage.setItem('sikuta_transactions', JSON.stringify(transactions.value))
    }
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

    items.value.unshift(item)
    persistLocal()

    if (isConnected.value) {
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

      if (isConnected.value) {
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

    if (isConnected.value) {
      try {
        await $fetch(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' })
        showSuccess('Data barang berhasil dihapus!')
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
  const addTransaction = async (trxData: Omit<StockTransaction, 'id' | 'transaction_number' | 'created_at'>) => {
    const trxNumber = `TRX-${trxData.transaction_type}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`

    const trx: StockTransaction = {
      ...trxData,
      id: 'trx-' + Date.now(),
      transaction_number: trxNumber,
      created_at: new Date().toISOString()
    }

    // Apply stock adjustments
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

    if (isConnected.value) {
      try {
        await $fetch('/api/transactions', { method: 'POST', body: trx })
        showSuccess(`Transaksi ${trx.transaction_type} sudah tersimpan ke Neon!`)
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
    initStore,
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
