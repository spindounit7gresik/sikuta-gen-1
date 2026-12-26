<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800 flex items-center gap-2">
        <span>List Pipa</span>
        <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-normal">
          {{ filteredPipes.length }} spesifikasi
        </span>
      </h2>

      <div class="flex items-center gap-3">
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Cari ukuran pipa, jenis, standard..." 
          class="appsheet-input !w-64 !py-1 !text-xs"
        />
      </div>
    </div>

    <!-- LIST CONTENT -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-gray-600 font-medium">
              <th class="py-3 px-4">Kode Pipa</th>
              <th class="py-3 px-4">Deskripsi & Ukuran</th>
              <th class="py-3 px-4">Standard Mutu</th>
              <th class="py-3 px-4">Lokasi Rak</th>
              <th class="py-3 px-4 text-right">Stok Fisik</th>
              <th class="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr v-for="pipe in filteredPipes" :key="pipe.id" class="hover:bg-gray-50/80 transition-colors">
              <td class="py-3 px-4 font-mono font-medium text-gray-900">
                {{ pipe.sku }}
              </td>
              <td class="py-3 px-4">
                <div class="font-medium text-gray-900">{{ pipe.name }}</div>
                <div class="text-[11px] text-gray-500">{{ pipe.category_name }}</div>
              </td>
              <td class="py-3 px-4 text-gray-600 font-mono text-[11px]">
                {{ pipe.standard }}
              </td>
              <td class="py-3 px-4 font-mono text-[11px] text-gray-600">
                {{ pipe.rack_location || '-' }}
              </td>
              <td class="py-3 px-4 text-right font-medium text-gray-900">
                <span :class="pipe.current_stock <= pipe.min_stock ? 'text-red-600 font-bold' : 'text-gray-900'">
                  {{ pipe.current_stock }} {{ pipe.unit }}
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-medium"
                  :class="pipe.current_stock <= pipe.min_stock ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'"
                >
                  {{ pipe.current_stock <= pipe.min_stock ? 'Stok Rendah' : 'Tersedia' }}
                </span>
              </td>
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

const { items, categories } = useWarehouse()
const searchQuery = ref('')

const pipeList = computed(() => {
  return items.value.map(item => {
    const cat = categories.value.find(c => c.id === item.category_id)
    let standard = 'ASTM A53 / SNI'
    if (item.name.toLowerCase().includes('galvanis')) standard = 'SNI 0039:2013'
    if (item.name.toLowerCase().includes('spiral')) standard = 'API 5L / ASTM A252'
    if (item.name.toLowerCase().includes('flange')) standard = 'ANSI B16.5'

    return {
      ...item,
      category_name: cat?.name || 'Pipa Baja',
      standard
    }
  })
})

const filteredPipes = computed(() => {
  const q = searchQuery.value.toLowerCase()
  if (!q) return pipeList.value
  return pipeList.value.filter(p => 
    p.sku.toLowerCase().includes(q) || 
    p.name.toLowerCase().includes(q) || 
    p.standard.toLowerCase().includes(q) ||
    (p.rack_location && p.rack_location.toLowerCase().includes(q))
  )
})
</script>
