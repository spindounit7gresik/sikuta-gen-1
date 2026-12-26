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

// STATE STORAGE (Kosong secara default — diisi dari Neon PostgreSQL atau input/import pengguna)
const warehouses = ref<Warehouse[]>([])
const categories = ref<Category[]>([])
const suppliers = ref<Supplier[]>([])
const items = ref<InventoryItem[]>([])
const transactions = ref<StockTransaction[]>([])
const opnames = ref<StockOpname[]>([])
const isLoaded = ref(false)
const isSyncing = ref(false)

export const useWarehouse = () => {
  const { isConnected, checkConnection } = useDatabase()

  // Initialize and load
  const initStore = async () => {
    if (isLoaded.value) return

    // Try localStorage fallback first for offline state persistence
    if (import.meta.client) {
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
        }>('/api/warehouse/init')

        if (res?.items) items.value = res.items
        if (res?.warehouses) warehouses.value = res.warehouses
        if (res?.categories) categories.value = res.categories
        if (res?.suppliers) suppliers.value = res.suppliers
        if (res?.transactions) transactions.value = res.transactions
      }
    } catch (err) {
      console.warn('Neon fetch notice, running in memory/localStorage fallback:', err)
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
    const item: InventoryItem = {
      ...newItem,
      id: 'item-' + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    items.value.unshift(item)
    persistLocal()

    if (isConnected.value) {
      try {
        await $fetch('/api/items', { method: 'POST', body: item })
      } catch (e) {
        console.error('Neon item insert error:', e)
      }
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
        } catch (e) {
          console.error('Neon item update error:', e)
        }
      }
    }
  }

  const deleteItem = async (id: string) => {
    items.value = items.value.filter(i => i.id !== id)
    persistLocal()

    if (isConnected.value) {
      try {
        await $fetch(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' })
      } catch (e) {
        console.error('Neon item delete error:', e)
      }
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
      } catch (e) {
        console.error('Neon trx insert error:', e)
      }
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
