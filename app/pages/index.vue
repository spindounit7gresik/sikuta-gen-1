<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER (TITLE + ACTIONS) -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800 flex items-center gap-2">
        <span>Inventaris Gudang</span>
        <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-normal">
          {{ filteredItems.length }} item
        </span>
      </h2>

      <div class="flex items-center gap-3">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Cari SKU, nama material, lokasi rak..." 
          class="appsheet-input !w-64 !py-1 !text-xs"
        />
        <button 
          @click="openAddModal"
          class="btn-appsheet-save !py-1.5 !px-3 flex items-center gap-1.5 text-xs"
        >
          <span>+ Tambah</span>
        </button>
      </div>
    </div>

    <!-- MAIN BODY -->
    <div class="flex-1 overflow-y-auto p-6 space-y-6">
      <!-- STATS BAR -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="p-3.5 border border-gray-200 rounded-md bg-white shadow-2xs">
          <div class="text-[11px] text-gray-500 font-normal">Total SKU / Material</div>
          <div class="text-xl font-bold text-gray-900 mt-0.5">{{ totalSkuCount }}</div>
        </div>

        <div class="p-3.5 border border-gray-200 rounded-md bg-white shadow-2xs">
          <div class="text-[11px] text-gray-500 font-normal">Stok di Bawah Batas Minimum</div>
          <div class="text-xl font-bold text-red-600 mt-0.5">{{ criticalStockCount }} SKU</div>
        </div>

        <div class="p-3.5 border border-gray-200 rounded-md bg-white shadow-2xs">
          <div class="text-[11px] text-gray-500 font-normal">Estimasi Nilai Stok</div>
          <div class="text-xl font-bold text-gray-900 mt-0.5">Rp {{ formatRupiah(totalInventoryValue) }}</div>
        </div>

        <div class="p-3.5 border border-gray-200 rounded-md bg-white shadow-2xs">
          <div class="text-[11px] text-gray-500 font-normal">Gudang Operasional</div>
          <div class="text-xl font-bold text-gray-900 mt-0.5">{{ warehouses.length }} Lokasi</div>
        </div>
      </div>

      <!-- TABLE INVENTARIS GUDANG -->
      <div class="border border-gray-200 rounded-md overflow-hidden bg-white shadow-2xs">
        <div class="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-xs">
          <div class="flex items-center gap-3">
            <select v-model="selectedCategory" class="px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-700 outline-none">
              <option value="">Semua Kategori</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
            <select v-model="selectedWarehouse" class="px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-700 outline-none">
              <option value="">Semua Lokasi Plant</option>
              <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
            </select>
          </div>
          <span class="text-[11px] text-gray-500">Klik baris untuk edit</span>
        </div>

        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-gray-50/50 border-b border-gray-200 text-gray-600 font-medium">
              <th class="py-3 px-4">Kode SKU</th>
              <th class="py-3 px-4">Nama Material & Kategori</th>
              <th class="py-3 px-4">Lokasi Rak</th>
              <th class="py-3 px-4 text-right">Stok Fisik</th>
              <th class="py-3 px-4 text-right">Min Stock</th>
              <th class="py-3 px-4 text-center">Status</th>
              <th class="py-3 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr 
              v-for="item in filteredItems" 
              :key="item.id" 
              class="hover:bg-gray-50/80 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-medium text-gray-900">{{ item.sku }}</td>
              <td class="py-3 px-4">
                <div class="font-medium text-gray-900">{{ item.name }}</div>
                <div class="text-[11px] text-gray-500">{{ getCategoryName(item.category_id) }} • {{ getWarehouseName(item.warehouse_id) }}</div>
              </td>
              <td class="py-3 px-4 font-mono text-gray-600">{{ item.rack_location || '-' }}</td>
              <td class="py-3 px-4 text-right font-medium text-gray-900">
                <span :class="item.current_stock <= item.min_stock ? 'text-red-600 font-bold' : 'text-gray-900'">
                  {{ item.current_stock }} {{ item.unit }}
                </span>
              </td>
              <td class="py-3 px-4 text-right text-gray-500">{{ item.min_stock }} {{ item.unit }}</td>
              <td class="py-3 px-4 text-center">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-medium"
                  :class="item.current_stock <= item.min_stock ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'"
                >
                  {{ item.current_stock <= item.min_stock ? 'Perlu Restock' : 'Aman' }}
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="editItem(item)" class="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                  <button @click="confirmDelete(item)" class="text-red-600 hover:text-red-800 font-medium">Hapus</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL ADD / EDIT MATERIAL -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div class="bg-white border border-gray-200 rounded-md w-full max-w-lg overflow-hidden shadow-xl">
        <div class="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
          <h3 class="text-sm font-semibold text-gray-900">
            {{ isEditing ? 'Edit Material' : 'Tambah Material Baru' }}
          </h3>
          <button @click="showModal = false" class="text-gray-400 hover:text-gray-700 text-sm">✕</button>
        </div>

        <form @submit.prevent="handleSubmit" class="p-5 space-y-3.5 text-xs">
          <div>
            <label class="block text-gray-500 mb-1">Kode SKU *</label>
            <input v-model="form.sku" required class="appsheet-input font-mono" />
          </div>

          <div>
            <label class="block text-gray-500 mb-1">Nama Material *</label>
            <input v-model="form.name" required class="appsheet-input" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-gray-500 mb-1">Kategori *</label>
              <select v-model="form.category_id" required class="appsheet-input bg-white">
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-gray-500 mb-1">Lokasi Plant *</label>
              <select v-model="form.warehouse_id" required class="appsheet-input bg-white">
                <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-gray-500 mb-1">Posisi Rak</label>
              <input v-model="form.rack_location" placeholder="RAK-A1" class="appsheet-input font-mono" />
            </div>
            <div>
              <label class="block text-gray-500 mb-1">Satuan *</label>
              <select v-model="form.unit" class="appsheet-input bg-white">
                <option value="BATANG">BATANG</option>
                <option value="TON">TON</option>
                <option value="PCS">PCS</option>
                <option value="ROLL">ROLL</option>
              </select>
            </div>
            <div>
              <label class="block text-gray-500 mb-1">Harga Satuan (Rp)</label>
              <input v-model.number="form.unit_cost" type="number" class="appsheet-input" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-gray-500 mb-1">Stok Fisik Saat Ini *</label>
              <input v-model.number="form.current_stock" type="number" required class="appsheet-input font-bold" />
            </div>
            <div>
              <label class="block text-gray-500 mb-1">Batas Minimum Stock *</label>
              <input v-model.number="form.min_stock" type="number" required class="appsheet-input" />
            </div>
          </div>

          <div class="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
            <button type="button" @click="showModal = false" class="btn-appsheet-cancel">Batal</button>
            <button type="submit" class="btn-appsheet-save">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import type { InventoryItem } from '~/types/inventory'

const { 
  items, 
  categories, 
  warehouses, 
  totalSkuCount, 
  totalInventoryValue, 
  criticalStockCount, 
  addItem, 
  updateItem, 
  deleteItem 
} = useWarehouse()

const searchQuery = ref('')
const selectedCategory = ref('')
const selectedWarehouse = ref('')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<string | null>(null)

const form = ref<Omit<InventoryItem, 'id'>>({
  sku: '',
  name: '',
  category_id: '',
  warehouse_id: '',
  rack_location: '',
  unit: 'BATANG',
  min_stock: 50,
  max_stock: 500,
  current_stock: 0,
  unit_cost: 0,
  status: 'active'
})

const filteredItems = computed(() => {
  return items.value.filter(item => {
    const q = searchQuery.value.toLowerCase()
    const matchQuery = !q || item.sku.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)
    const matchCat = !selectedCategory.value || item.category_id === selectedCategory.value
    const matchWh = !selectedWarehouse.value || item.warehouse_id === selectedWarehouse.value
    return matchQuery && matchCat && matchWh
  })
})

const getCategoryName = (id?: string) => categories.value.find(c => c.id === id)?.name || '-'
const getWarehouseName = (id?: string) => warehouses.value.find(w => w.id === id)?.name || '-'
const formatRupiah = (val: number) => new Intl.NumberFormat('id-ID').format(val)

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = {
    sku: 'SPN-' + Math.floor(1000 + Math.random() * 9000),
    name: '',
    category_id: categories.value[0]?.id || '',
    warehouse_id: warehouses.value[0]?.id || '',
    rack_location: '',
    unit: 'BATANG',
    min_stock: 50,
    max_stock: 500,
    current_stock: 0,
    unit_cost: 0,
    status: 'active'
  }
  showModal.value = true
}

const editItem = (item: InventoryItem) => {
  isEditing.value = true
  editingId.value = item.id
  form.value = { ...item }
  showModal.value = true
}

const handleSubmit = async () => {
  if (isEditing.value && editingId.value) {
    await updateItem(editingId.value, form.value)
  } else {
    await addItem(form.value)
  }
  showModal.value = false
}

const confirmDelete = async (item: InventoryItem) => {
  if (confirm(`Hapus material "${item.name}"?`)) {
    await deleteItem(item.id)
  }
}
</script>
