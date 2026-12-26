<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
        Total Stok
      </h2>
      <span class="text-xs text-gray-500">
        Rekapitulasi Agregat Gudang Spindo
      </span>
    </div>

    <!-- SUMMARY METRICS -->
    <div class="flex-1 overflow-y-auto p-6 space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 border border-gray-200 rounded-md bg-white shadow-2xs">
          <span class="text-xs text-gray-500 uppercase font-semibold">Total Pipa Jadi (Finished Goods)</span>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ totalPipaBatang }} <span class="text-xs font-normal text-gray-500">Batang</span></div>
        </div>

        <div class="p-4 border border-gray-200 rounded-md bg-white shadow-2xs">
          <span class="text-xs text-gray-500 uppercase font-semibold">Total Raw Material (Plat / Coil)</span>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ totalCoilTon }} <span class="text-xs font-normal text-gray-500">Ton</span></div>
        </div>

        <div class="p-4 border border-gray-200 rounded-md bg-white shadow-2xs">
          <span class="text-xs text-gray-500 uppercase font-semibold">Total Fitting & Flange</span>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ totalFittingPcs }} <span class="text-xs font-normal text-gray-500">Pcs</span></div>
        </div>
      </div>

      <!-- TABLE PER CATEGORY -->
      <div class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs">
        <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 font-medium text-xs text-gray-700">
          Rincian Akumulasi per Kategori Material
        </div>
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-gray-200 text-gray-500 font-normal">
              <th class="py-2.5 px-4">Kategori</th>
              <th class="py-2.5 px-4">Jumlah SKU</th>
              <th class="py-2.5 px-4 text-right">Total Kuantitas Fisik</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr v-for="cat in categories" :key="cat.id" class="hover:bg-gray-50/60">
              <td class="py-3 px-4 font-medium text-gray-900">{{ cat.name }}</td>
              <td class="py-3 px-4 text-gray-600">{{ getItemsInCategory(cat.id).length }} SKU</td>
              <td class="py-3 px-4 text-right font-bold text-gray-900">{{ getTotalStockForCat(cat.id) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'

const { items, categories } = useWarehouse()

const totalPipaBatang = computed(() => {
  return items.value
    .filter(i => i.unit === 'BATANG')
    .reduce((acc, i) => acc + i.current_stock, 0)
})

const totalCoilTon = computed(() => {
  return items.value
    .filter(i => i.unit === 'TON')
    .reduce((acc, i) => acc + i.current_stock, 0)
})

const totalFittingPcs = computed(() => {
  return items.value
    .filter(i => i.unit === 'PCS')
    .reduce((acc, i) => acc + i.current_stock, 0)
})

const getItemsInCategory = (catId: string) => {
  return items.value.filter(i => i.category_id === catId)
}

const getTotalStockForCat = (catId: string) => {
  const list = getItemsInCategory(catId)
  if (list.length === 0) return '0'
  const sum = list.reduce((acc, i) => acc + i.current_stock, 0)
  const unit = list[0]?.unit || 'UNIT'
  return `${sum} ${unit}`
}
</script>
