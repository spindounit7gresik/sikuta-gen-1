<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
        Data Kode Material
      </h2>

      <div class="flex items-center gap-2">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Cari kode material, barcode..." 
          class="appsheet-input !w-64 !py-1 !text-xs"
        />
      </div>
    </div>

    <!-- TABLE -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-gray-600 font-medium">
              <th class="py-3 px-4">Kode SKU</th>
              <th class="py-3 px-4">Barcode</th>
              <th class="py-3 px-4">Nama Material</th>
              <th class="py-3 px-4">Satuan (UoM)</th>
              <th class="py-3 px-4 text-right">Harga Pokok (Rp)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr v-for="item in filteredMaterials" :key="item.id" class="hover:bg-gray-50/80 transition-colors">
              <td class="py-3 px-4 font-mono font-medium text-gray-900">{{ item.sku }}</td>
              <td class="py-3 px-4 font-mono text-gray-500">{{ item.barcode || '-' }}</td>
              <td class="py-3 px-4 font-medium text-gray-900">{{ item.name }}</td>
              <td class="py-3 px-4">{{ item.unit }}</td>
              <td class="py-3 px-4 text-right font-medium text-gray-900">Rp {{ item.unit_cost.toLocaleString('id-ID') }}</td>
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

const { items } = useWarehouse()
const searchQuery = ref('')

const filteredMaterials = computed(() => {
  const q = searchQuery.value.toLowerCase()
  if (!q) return items.value
  return items.value.filter(i => 
    i.sku.toLowerCase().includes(q) || 
    i.name.toLowerCase().includes(q) ||
    (i.barcode && i.barcode.toLowerCase().includes(q))
  )
})
</script>
