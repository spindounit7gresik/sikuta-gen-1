<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
        Inventaris Pergudang
      </h2>

      <div class="flex items-center gap-2">
        <select 
          v-model="selectedWhId" 
          class="appsheet-input !w-60 !py-1 !text-xs cursor-pointer"
        >
          <option value="">Semua Gudang Plant</option>
          <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
        </select>
      </div>
    </div>

    <!-- CARDS PER GUDANG -->
    <div class="flex-1 overflow-y-auto p-6 space-y-6">
      <div 
        v-for="wh in displayedWarehouses" 
        :key="wh.id"
        class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs"
      >
        <!-- Warehouse Title Header -->
        <div class="px-5 py-3.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                {{ wh.code }}
              </span>
              <h3 class="text-sm font-semibold text-gray-900">{{ wh.name }}</h3>
            </div>
            <p class="text-[11px] text-gray-500 mt-0.5">{{ wh.location }} • PIC: {{ wh.pic_name }} ({{ wh.pic_phone }})</p>
          </div>

          <span class="text-xs font-medium text-gray-600">
            Total Material: <strong class="text-gray-900">{{ getItemsForWarehouse(wh.id).length }}</strong>
          </span>
        </div>

        <!-- Items in this warehouse -->
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-gray-100 text-gray-500 bg-white">
                <th class="py-2.5 px-4 font-normal">Kode SKU</th>
                <th class="py-2.5 px-4 font-normal">Nama Material</th>
                <th class="py-2.5 px-4 font-normal">Lokasi Rak</th>
                <th class="py-2.5 px-4 font-normal text-right">Stok Fisik</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 text-gray-700">
              <tr v-for="item in getItemsForWarehouse(wh.id)" :key="item.id" class="hover:bg-gray-50/60">
                <td class="py-2.5 px-4 font-mono font-medium text-gray-900">{{ item.sku }}</td>
                <td class="py-2.5 px-4">{{ item.name }}</td>
                <td class="py-2.5 px-4 font-mono text-gray-500">{{ item.rack_location || '-' }}</td>
                <td class="py-2.5 px-4 text-right font-medium text-gray-900">{{ item.current_stock }} {{ item.unit }}</td>
              </tr>
              <tr v-if="getItemsForWarehouse(wh.id).length === 0">
                <td colspan="4" class="py-6 text-center text-gray-400">Belum ada material yang terdaftar di gudang ini.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'

const { warehouses, items } = useWarehouse()
const selectedWhId = ref('')

const displayedWarehouses = computed(() => {
  if (!selectedWhId.value) return warehouses.value
  return warehouses.value.filter(w => w.id === selectedWhId.value)
})

const getItemsForWarehouse = (whId: string) => {
  return items.value.filter(i => i.warehouse_id === whId)
}
</script>
