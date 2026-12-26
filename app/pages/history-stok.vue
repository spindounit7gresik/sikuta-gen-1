<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
        History Stok
      </h2>

      <div class="flex items-center gap-2">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Cari no. dokumen, no. transaksi..." 
          class="appsheet-input !w-64 !py-1 !text-xs"
        />
      </div>
    </div>

    <!-- LOG CONTENT -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-gray-600 font-medium">
              <th class="py-3 px-4">Tanggal</th>
              <th class="py-3 px-4">No. Transaksi</th>
              <th class="py-3 px-4">Tipe Mutasi</th>
              <th class="py-3 px-4">No. Dokumen / Ref</th>
              <th class="py-3 px-4">Detail Material</th>
              <th class="py-3 px-4">Petugas</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr v-for="trx in filteredHistory" :key="trx.id" class="hover:bg-gray-50/80 transition-colors">
              <td class="py-3 px-4 font-mono text-gray-600">{{ trx.transaction_date }}</td>
              <td class="py-3 px-4 font-mono font-medium text-gray-900">{{ trx.transaction_number }}</td>
              <td class="py-3 px-4">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-medium"
                  :class="trx.transaction_type === 'IN' 
                    ? 'bg-green-50 text-green-700 border border-green-200' 
                    : trx.transaction_type === 'OUT' 
                    ? 'bg-red-50 text-red-600 border border-red-200' 
                    : 'bg-blue-50 text-blue-700 border border-blue-200'"
                >
                  {{ trx.transaction_type === 'IN' ? 'Barang Masuk (IN)' : trx.transaction_type === 'OUT' ? 'Barang Keluar (OUT)' : 'Adjustment / Mutasi' }}
                </span>
              </td>
              <td class="py-3 px-4 font-mono text-gray-600">{{ trx.reference_number || '-' }}</td>
              <td class="py-3 px-4">
                <div v-for="(line, idx) in trx.items" :key="idx" class="text-[11px] text-gray-800">
                  <strong>{{ line.quantity }}</strong> x {{ getItemName(line.item_id) }}
                </div>
              </td>
              <td class="py-3 px-4 text-gray-600">{{ trx.created_by || 'Dendi Setiawan' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'

const { transactions, items } = useWarehouse()
const searchQuery = ref('')

const getItemName = (id: string) => {
  return items.value.find(i => i.id === id)?.name || 'Material'
}

const filteredHistory = computed(() => {
  const q = searchQuery.value.toLowerCase()
  if (!q) return transactions.value
  return transactions.value.filter(t => 
    t.transaction_number.toLowerCase().includes(q) ||
    (t.reference_number && t.reference_number.toLowerCase().includes(q)) ||
    (t.notes && t.notes.toLowerCase().includes(q))
  )
})
</script>
