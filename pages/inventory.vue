<template>
  <div class="space-y-6">
    <!-- PAGE HEADER -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>Master Data Barang & Material</span>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-normal">
            {{ filteredItems.length }} item
          </span>
        </h1>
        <p class="text-xs text-slate-400 mt-1">
          Katalog material pipa, coil baja, fitting, dan komponen logistik Spindo.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <button 
          @click="openAddModal"
          class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Tambah Material Baru
        </button>
      </div>
    </div>

    <!-- FILTER & SEARCH TOOLBAR -->
    <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
      <!-- Search Input -->
      <div class="relative w-full md:w-80">
        <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </span>
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Cari SKU, nama, lokasi rak..." 
          class="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <!-- Category Filter -->
        <select 
          v-model="selectedCategory"
          class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-amber-500"
        >
          <option value="">Semua Kategori</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>

        <!-- Warehouse Filter -->
        <select 
          v-model="selectedWarehouse"
          class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-amber-500"
        >
          <option value="">Semua Lokasi Gudang</option>
          <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
        </select>

        <!-- Quick toggle critical only -->
        <button 
          @click="showCriticalOnly = !showCriticalOnly"
          class="px-3 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer"
          :class="showCriticalOnly 
            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' 
            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'"
        >
          <span class="w-2 h-2 rounded-full" :class="showCriticalOnly ? 'bg-rose-400' : 'bg-slate-600'"></span>
          Stok Menipis
        </button>
      </div>
    </div>

    <!-- INVENTORY TABLE -->
    <div class="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold text-[11px]">
              <th class="py-3.5 px-4">SKU / Kode</th>
              <th class="py-3.5 px-4">Nama Material</th>
              <th class="py-3.5 px-4">Kategori & Gudang</th>
              <th class="py-3.5 px-4">Lokasi Rak</th>
              <th class="py-3.5 px-4 text-right">Stok Saat Ini</th>
              <th class="py-3.5 px-4 text-right">Harga Satuan</th>
              <th class="py-3.5 px-4 text-center">Status</th>
              <th class="py-3.5 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr 
              v-for="item in filteredItems" 
              :key="item.id"
              class="hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-bold text-amber-400">
                {{ item.sku }}
              </td>
              <td class="py-3 px-4">
                <div class="font-semibold text-white">{{ item.name }}</div>
                <div class="text-[10px] text-slate-500">Barcode: {{ item.barcode || '-' }}</div>
              </td>
              <td class="py-3 px-4 text-slate-300">
                <div class="text-white">{{ getCategoryName(item.category_id) }}</div>
                <div class="text-[10px] text-slate-400">{{ getWarehouseName(item.warehouse_id) }}</div>
              </td>
              <td class="py-3 px-4 font-mono text-[11px] text-slate-300">
                <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700/80">
                  {{ item.rack_location || 'Belum diatur' }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="font-bold text-sm" :class="item.current_stock <= item.min_stock ? 'text-rose-400' : 'text-emerald-400'">
                  {{ item.current_stock }} <span class="text-xs text-slate-400">{{ item.unit }}</span>
                </div>
                <div class="text-[10px] text-slate-500">Min: {{ item.min_stock }} • Max: {{ item.max_stock }}</div>
              </td>
              <td class="py-3 px-4 text-right font-medium text-slate-200">
                Rp {{ formatRupiah(item.unit_cost) }}
              </td>
              <td class="py-3 px-4 text-center">
                <span 
                  v-if="item.current_stock <= 0"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30"
                >
                  Habis
                </span>
                <span 
                  v-else-if="item.current_stock <= item.min_stock"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30"
                >
                  Kritis
                </span>
                <span 
                  v-else
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                >
                  Normal
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <button 
                    @click="editItem(item)"
                    class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                    title="Edit Item"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  </button>
                  <button 
                    @click="confirmDelete(item)"
                    class="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Hapus"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="filteredItems.length === 0" class="p-12 text-center text-slate-500 text-xs">
          Tidak ada material yang sesuai dengan kriteria pencarian.
        </div>
      </div>
    </div>

    <!-- MODAL ADD / EDIT ITEM -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div class="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div class="p-5 border-b border-slate-800 flex items-center justify-between">
          <h2 class="text-base font-bold text-white">
            {{ isEditing ? 'Edit Material' : 'Tambah Material Baru' }}
          </h2>
          <button @click="closeModal" class="text-slate-400 hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleSubmit" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Kode SKU *</label>
              <input 
                v-model="form.sku" 
                required 
                placeholder="misal: SPN-PIP-BLK-6IN" 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Barcode / Barcode Scanner</label>
              <input 
                v-model="form.barcode" 
                placeholder="misal: 8991001007" 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label class="block text-slate-400 mb-1 font-medium">Nama Material / Spesifikasi *</label>
            <input 
              v-model="form.name" 
              required 
              placeholder="misal: Pipa Welded ERW 6 Inch SCH 40 ASTM A53" 
              class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Kategori Material *</label>
              <select 
                v-model="form.category_id" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              >
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Lokasi Gudang Plant *</label>
              <select 
                v-model="form.warehouse_id" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              >
                <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Posisi Rak / Bay</label>
              <input 
                v-model="form.rack_location" 
                placeholder="misal: RAK-B02-01" 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Satuan (UoM) *</label>
              <select 
                v-model="form.unit" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              >
                <option value="BATANG">BATANG</option>
                <option value="TON">TON</option>
                <option value="PCS">PCS</option>
                <option value="ROLL">ROLL</option>
                <option value="METER">METER</option>
                <option value="BOX">BOX</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Harga Pokok (Rp)</label>
              <input 
                v-model.number="form.unit_cost" 
                type="number" 
                min="0"
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Stok Fisik Saat Ini *</label>
              <input 
                v-model.number="form.current_stock" 
                type="number" 
                min="0" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none font-bold"
              />
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Minimum Stock *</label>
              <input 
                v-model.number="form.min_stock" 
                type="number" 
                min="0" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Maximum Stock</label>
              <input 
                v-model.number="form.max_stock" 
                type="number" 
                min="0" 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button 
              type="button" 
              @click="closeModal" 
              class="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer font-medium"
            >
              Batal
            </button>
            <button 
              type="submit" 
              class="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              {{ isEditing ? 'Simpan Perubahan' : 'Simpan Material' }}
            </button>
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

const { items, categories, warehouses, addItem, updateItem, deleteItem } = useWarehouse()

const searchQuery = ref('')
const selectedCategory = ref('')
const selectedWarehouse = ref('')
const showCriticalOnly = ref(false)

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<string | null>(null)

const form = ref<Omit<InventoryItem, 'id'>>({
  sku: '',
  barcode: '',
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
})

const filteredItems = computed(() => {
  return items.value.filter(item => {
    // Search query
    const q = searchQuery.value.toLowerCase()
    const matchQuery = !q || 
      item.sku.toLowerCase().includes(q) || 
      item.name.toLowerCase().includes(q) || 
      (item.rack_location && item.rack_location.toLowerCase().includes(q))

    // Category
    const matchCategory = !selectedCategory.value || item.category_id === selectedCategory.value

    // Warehouse
    const matchWarehouse = !selectedWarehouse.value || item.warehouse_id === selectedWarehouse.value

    // Critical only
    const matchCritical = !showCriticalOnly.value || item.current_stock <= item.min_stock

    return matchQuery && matchCategory && matchWarehouse && matchCritical
  })
})

const getCategoryName = (id?: string) => {
  return categories.value.find(c => c.id === id)?.name || '-'
}

const getWarehouseName = (id?: string) => {
  return warehouses.value.find(w => w.id === id)?.name || '-'
}

const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID').format(val)
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = {
    sku: 'SPN-' + Math.floor(1000 + Math.random() * 9000),
    barcode: '',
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

const closeModal = () => {
  showModal.value = false
}

const handleSubmit = async () => {
  if (isEditing.value && editingId.value) {
    await updateItem(editingId.value, form.value)
  } else {
    await addItem(form.value)
  }
  closeModal()
}

const confirmDelete = async (item: InventoryItem) => {
  if (confirm(`Apakah Anda yakin ingin menghapus material "${item.name}" (${item.sku})?`)) {
    await deleteItem(item.id)
  }
}
</script>
