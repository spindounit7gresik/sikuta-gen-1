<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800 flex items-center gap-2">
        <span>Stock Opname Fisik</span>
        <span v-if="diffCount > 0" class="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">
          {{ diffCount }} selisih
        </span>
      </h2>

      <div class="flex items-center gap-3">
        <button 
          v-if="hasChanges"
          type="button" 
          @click="saveOpnameAdjustment"
          class="btn-appsheet-save"
        >
          Save Rekonsiliasi ({{ diffCount }})
        </button>
      </div>
    </div>

    <!-- WAREHOUSE SELECTION TOOLBAR -->
    <div class="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
      <div class="flex items-center gap-3">
        <label class="font-normal text-gray-600">Pilih Gudang Plant:</label>
        <select 
          v-model="selectedWarehouseId"
          class="appsheet-input !w-60 !py-1 !text-xs cursor-pointer bg-white"
        >
          <option value="">Semua Lokasi Gudang</option>
          <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
        </select>
      </div>

      <div class="flex items-center gap-4 text-gray-600">
        <div>Sesuai: <strong class="text-green-700">{{ matchCount }}</strong></div>
        <div>Selisih: <strong class="text-red-600">{{ diffCount }}</strong></div>
      </div>
    </div>

    <!-- OPNAME WORKSHEET TABLE -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-gray-600 font-medium">
              <th class="py-3 px-4">SKU / Material</th>
              <th class="py-3 px-4">Lokasi Rak</th>
              <th class="py-3 px-4 text-right">Stok Sistem</th>
              <th class="py-3 px-4 text-center w-48">Hitung Fisik Aktual</th>
              <th class="py-3 px-4 text-right">Selisih</th>
              <th class="py-3 px-4">Keterangan / Temuan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr 
              v-for="row in opnameRows" 
              :key="row.item.id"
              class="hover:bg-gray-50/80 transition-colors"
            >
              <td class="py-3 px-4">
                <div class="font-medium text-gray-900 font-mono">{{ row.item.sku }}</div>
                <div class="text-gray-600">{{ row.item.name }}</div>
              </td>
              <td class="py-3 px-4 font-mono text-gray-500">
                {{ row.item.rack_location || '-' }}
              </td>
              <td class="py-3 px-4 text-right font-medium text-gray-900">
                {{ row.item.current_stock }} {{ row.item.unit }}
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <input 
                    v-model.number="row.physical_count" 
                    type="number" 
                    min="0"
                    class="w-20 px-2 py-1 text-center border rounded text-xs font-bold outline-none"
                    :class="row.physical_count === row.item.current_stock 
                      ? 'border-gray-300 text-gray-900' 
                      : 'border-red-400 text-red-600 bg-red-50/50'"
                  />
                  <span class="text-[11px] text-gray-500">{{ row.item.unit }}</span>
                </div>
              </td>
              <td class="py-3 px-4 text-right font-bold text-xs">
                <span 
                  v-if="row.physical_count - row.item.current_stock === 0"
                  class="text-green-600"
                >
                  0
                </span>
                <span 
                  v-else-if="row.physical_count - row.item.current_stock > 0"
                  class="text-blue-600"
                >
                  +{{ row.physical_count - row.item.current_stock }}
                </span>
                <span 
                  v-else
                  class="text-red-600"
                >
                  {{ row.physical_count - row.item.current_stock }}
                </span>
              </td>
              <td class="py-3 px-4">
                <input 
                  v-model="row.notes" 
                  placeholder="Catatan jika selisih..." 
                  class="w-full px-2 py-1 border border-gray-200 rounded text-xs outline-none focus:border-blue-500"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import type { InventoryItem } from '~/types/inventory'

const { items, warehouses, updateItem, addTransaction } = useWarehouse()

const selectedWarehouseId = ref('')

interface OpnameRow {
  item: InventoryItem
  physical_count: number
  notes: string
}

const opnameRows = ref<OpnameRow[]>([])

const populateRows = () => {
  const targetItems = selectedWarehouseId.value 
    ? items.value.filter(i => i.warehouse_id === selectedWarehouseId.value)
    : items.value

  opnameRows.value = targetItems.map(item => ({
    item,
    physical_count: item.current_stock,
    notes: ''
  }))
}

watch(items, () => populateRows(), { immediate: true })
watch(selectedWarehouseId, () => populateRows())

const diffCount = computed(() => {
  return opnameRows.value.filter(r => r.physical_count !== r.item.current_stock).length
})

const matchCount = computed(() => {
  return opnameRows.value.filter(r => r.physical_count === r.item.current_stock).length
})

const hasChanges = computed(() => diffCount.value > 0)

const saveOpnameAdjustment = async () => {
  const changes = opnameRows.value.filter(r => r.physical_count !== r.item.current_stock)
  if (changes.length === 0) return

  if (confirm(`Simpan penyesuaian untuk ${changes.length} material yang memiliki selisih fisik?`)) {
    for (const change of changes) {
      await updateItem(change.item.id, {
        current_stock: change.physical_count
      })
    }

    await addTransaction({
      transaction_type: 'ADJUSTMENT',
      reference_number: 'OPNAME-' + new Date().toISOString().slice(0, 10).replace(/-/g, ''),
      transaction_date: new Date().toISOString().slice(0, 10),
      notes: `Stock Opname: ${changes.length} item disesuaikan`,
      status: 'completed',
      created_by: 'Auditor Gudang',
      items: changes.map(c => ({
        item_id: c.item.id,
        quantity: c.physical_count,
        notes: c.notes
      }))
    })

    alert('Stock Opname berhasil disimpan!')
    populateRows()
  }
}
</script>
