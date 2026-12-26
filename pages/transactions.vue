<template>
  <div class="space-y-6">
    <!-- PAGE HEADER -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>Mutasi & Transaksi Pergudangan</span>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-normal">
            {{ filteredTransactions.length }} catatan
          </span>
        </h1>
        <p class="text-xs text-slate-400 mt-1">
          Penerimaan barang dari supplier (Inbound), pengeluaran surat jalan (Outbound), dan mutasi antar plant.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <button 
          @click="openTransactionModal"
          class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Catat Transaksi Baru
        </button>
      </div>
    </div>

    <!-- FILTER TABS & SEARCH -->
    <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
      <!-- Tabs -->
      <div class="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg text-xs">
        <button 
          @click="activeTab = 'ALL'"
          class="px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer"
          :class="activeTab === 'ALL' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:text-white'"
        >
          Semua
        </button>
        <button 
          @click="activeTab = 'IN'"
          class="px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          :class="activeTab === 'IN' ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-400 hover:text-emerald-400'"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          Masuk (Inbound)
        </button>
        <button 
          @click="activeTab = 'OUT'"
          class="px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          :class="activeTab === 'OUT' ? 'bg-rose-500/20 text-rose-300 font-bold' : 'text-slate-400 hover:text-rose-400'"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
          Keluar (Outbound)
        </button>
        <button 
          @click="activeTab = 'TRANSFER'"
          class="px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          :class="activeTab === 'TRANSFER' ? 'bg-blue-500/20 text-blue-300 font-bold' : 'text-slate-400 hover:text-blue-400'"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
          Transfer Antar Gudang
        </button>
      </div>

      <!-- Search Input -->
      <div class="relative w-full sm:w-72">
        <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </span>
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Cari nomor transaksi, referensi..." 
          class="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>
    </div>

    <!-- TRANSACTIONS LIST -->
    <div class="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold text-[11px]">
              <th class="py-3.5 px-4">No. Transaksi</th>
              <th class="py-3.5 px-4">Tipe</th>
              <th class="py-3.5 px-4">No. Referensi / PO</th>
              <th class="py-3.5 px-4">Gudang / Pihak Terkait</th>
              <th class="py-3.5 px-4">Detail Material</th>
              <th class="py-3.5 px-4">Tanggal & Petugas</th>
              <th class="py-3.5 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr 
              v-for="trx in filteredTransactions" 
              :key="trx.id"
              class="hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-bold text-white">
                {{ trx.transaction_number }}
              </td>
              <td class="py-3 px-4">
                <span 
                  class="px-2 py-0.5 rounded font-bold text-[10px]"
                  :class="trx.transaction_type === 'IN' 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : trx.transaction_type === 'OUT' 
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'"
                >
                  {{ trx.transaction_type === 'IN' ? 'MASUK (IN)' : trx.transaction_type === 'OUT' ? 'KELUAR (OUT)' : 'TRANSFER' }}
                </span>
              </td>
              <td class="py-3 px-4 text-slate-300 font-mono">
                {{ trx.reference_number || '-' }}
              </td>
              <td class="py-3 px-4 text-slate-300">
                <div v-if="trx.transaction_type === 'IN'" class="text-xs">
                  <div class="text-white font-medium">Gudang: {{ getWarehouseName(trx.target_warehouse_id) }}</div>
                  <div class="text-[10px] text-slate-400">Supplier: {{ getSupplierName(trx.supplier_id) }}</div>
                </div>
                <div v-else-if="trx.transaction_type === 'OUT'" class="text-xs">
                  <div class="text-white font-medium">Dari: {{ getWarehouseName(trx.source_warehouse_id) }}</div>
                  <div class="text-[10px] text-slate-400">Tujuan: Eksternal / Proyek</div>
                </div>
                <div v-else class="text-xs">
                  <div class="text-white font-medium">{{ getWarehouseName(trx.source_warehouse_id) }} ➔ {{ getWarehouseName(trx.target_warehouse_id) }}</div>
                </div>
              </td>
              <td class="py-3 px-4">
                <div v-if="trx.items && trx.items.length > 0" class="space-y-1">
                  <div v-for="(line, idx) in trx.items" :key="idx" class="text-[11px] text-slate-200">
                    <span class="font-bold text-amber-400">{{ line.quantity }}</span> 
                    {{ getItemUnit(line.item_id) }} • 
                    <span class="text-slate-300">{{ getItemName(line.item_id) }}</span>
                  </div>
                </div>
                <div v-else class="text-slate-500 text-[11px]">-</div>
              </td>
              <td class="py-3 px-4 text-slate-300">
                <div class="font-medium text-white">{{ trx.transaction_date }}</div>
                <div class="text-[10px] text-slate-400">{{ trx.created_by || 'Admin Gudang' }}</div>
              </td>
              <td class="py-3 px-4 text-center">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {{ trx.status.toUpperCase() }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="filteredTransactions.length === 0" class="p-12 text-center text-slate-500 text-xs">
          Belum ada transaksi pada kategori ini.
        </div>
      </div>
    </div>

    <!-- MODAL NEW TRANSACTION -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div class="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div class="p-5 border-b border-slate-800 flex items-center justify-between">
          <h2 class="text-base font-bold text-white flex items-center gap-2">
            <span>Pencatatan Mutasi Barang Gudang</span>
          </h2>
          <button @click="showModal = false" class="text-slate-400 hover:text-white cursor-pointer">✕</button>
        </div>

        <form @submit.prevent="handleTransactionSubmit" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
          <!-- Tipe Mutasi -->
          <div>
            <label class="block text-slate-400 mb-1.5 font-medium">Jenis Mutasi *</label>
            <div class="grid grid-cols-3 gap-3">
              <button 
                type="button" 
                @click="form.transaction_type = 'IN'"
                class="py-2.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer text-center"
                :class="form.transaction_type === 'IN' 
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/20' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'"
              >
                + Masuk (Inbound PO)
              </button>
              <button 
                type="button" 
                @click="form.transaction_type = 'OUT'"
                class="py-2.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer text-center"
                :class="form.transaction_type === 'OUT' 
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-md shadow-rose-500/20' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'"
              >
                - Keluar (Surat Jalan)
              </button>
              <button 
                type="button" 
                @click="form.transaction_type = 'TRANSFER'"
                class="py-2.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer text-center"
                :class="form.transaction_type === 'TRANSFER' 
                  ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-md shadow-blue-500/20' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'"
              >
                ↔ Transfer Antar Plant
              </button>
            </div>
          </div>

          <!-- Referensi & Tanggal -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Nomor Dokumen / PO / Surat Jalan *</label>
              <input 
                v-model="form.reference_number" 
                required 
                placeholder="misal: PO-KS-2026-09 atau SJ-SPINDO-102" 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-slate-400 mb-1 font-medium">Tanggal Transaksi *</label>
              <input 
                v-model="form.transaction_date" 
                type="date" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <!-- Gudang & Pemasok -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div v-if="form.transaction_type === 'IN' || form.transaction_type === 'TRANSFER'">
              <label class="block text-slate-400 mb-1 font-medium">Gudang Penerima (Target) *</label>
              <select 
                v-model="form.target_warehouse_id" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              >
                <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
              </select>
            </div>

            <div v-if="form.transaction_type === 'OUT' || form.transaction_type === 'TRANSFER'">
              <label class="block text-slate-400 mb-1 font-medium">Gudang Asal (Source) *</label>
              <select 
                v-model="form.source_warehouse_id" 
                required 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              >
                <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">{{ wh.name }}</option>
              </select>
            </div>

            <div v-if="form.transaction_type === 'IN'">
              <label class="block text-slate-400 mb-1 font-medium">Pemasok / Vendor *</label>
              <select 
                v-model="form.supplier_id" 
                class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
              >
                <option value="">Pilih Supplier</option>
                <option v-for="sup in suppliers" :key="sup.id" :value="sup.id">{{ sup.name }}</option>
              </select>
            </div>
          </div>

          <!-- Material Item Lines -->
          <div class="border border-slate-800 rounded-xl p-4 bg-slate-950/60 space-y-3">
            <div class="flex items-center justify-between">
              <span class="font-bold text-white text-xs">Daftar Material yang Ditransaksikan</span>
              <button 
                type="button" 
                @click="addItemLine"
                class="text-[11px] font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
              >
                + Tambah Baris Material
              </button>
            </div>

            <div 
              v-for="(line, index) in itemLines" 
              :key="index"
              class="grid grid-cols-12 gap-2 items-center bg-slate-900/80 p-2.5 rounded-lg border border-slate-800"
            >
              <div class="col-span-7">
                <label class="block text-[10px] text-slate-400 mb-0.5">Pilih Material / SKU</label>
                <select 
                  v-model="line.item_id" 
                  required 
                  class="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-white focus:border-amber-500 outline-none"
                >
                  <option v-for="item in items" :key="item.id" :value="item.id">
                    {{ item.sku }} - {{ item.name }} (Stok: {{ item.current_stock }} {{ item.unit }})
                  </option>
                </select>
              </div>

              <div class="col-span-4">
                <label class="block text-[10px] text-slate-400 mb-0.5">Kuantitas</label>
                <input 
                  v-model.number="line.quantity" 
                  type="number" 
                  min="1" 
                  required 
                  placeholder="Jumlah"
                  class="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-white font-bold focus:border-amber-500 outline-none"
                />
              </div>

              <div class="col-span-1 text-center pt-3">
                <button 
                  type="button" 
                  @click="removeItemLine(index)"
                  class="text-rose-400 hover:text-rose-300 font-bold text-sm cursor-pointer"
                  title="Hapus Baris"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          <!-- Keterangan -->
          <div>
            <label class="block text-slate-400 mb-1 font-medium">Catatan / Catatan Sopir & Armada</label>
            <textarea 
              v-model="form.notes" 
              rows="2" 
              placeholder="Nomor polisi truk armada pengangkut, keterangan segel, hasil uji lab..." 
              class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:border-amber-500 outline-none"
            ></textarea>
          </div>

          <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button 
              type="button" 
              @click="showModal = false" 
              class="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer font-medium"
            >
              Batal
            </button>
            <button 
              type="submit" 
              class="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              Simpan & Mutasi Stok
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
import type { StockTransaction, StockTransactionItem } from '~/types/inventory'

const { transactions, warehouses, suppliers, items, addTransaction } = useWarehouse()

const activeTab = ref<'ALL' | 'IN' | 'OUT' | 'TRANSFER'>('ALL')
const searchQuery = ref('')
const showModal = ref(false)

const form = ref<{
  transaction_type: 'IN' | 'OUT' | 'TRANSFER'
  reference_number: string
  transaction_date: string
  target_warehouse_id: string
  source_warehouse_id: string
  supplier_id: string
  notes: string
  created_by: string
}>({
  transaction_type: 'IN',
  reference_number: '',
  transaction_date: new Date().toISOString().slice(0, 10),
  target_warehouse_id: warehouses.value[0]?.id || '',
  source_warehouse_id: warehouses.value[1]?.id || '',
  supplier_id: suppliers.value[0]?.id || '',
  notes: '',
  created_by: 'Admin Gudang Spindo'
})

const itemLines = ref<{ item_id: string; quantity: number }[]>([])

const openTransactionModal = () => {
  form.value = {
    transaction_type: 'IN',
    reference_number: 'PO-SPINDO-' + Math.floor(1000 + Math.random() * 9000),
    transaction_date: new Date().toISOString().slice(0, 10),
    target_warehouse_id: warehouses.value[0]?.id || '',
    source_warehouse_id: warehouses.value[1]?.id || '',
    supplier_id: suppliers.value[0]?.id || '',
    notes: '',
    created_by: 'Admin Gudang Spindo'
  }
  itemLines.value = [
    { item_id: items.value[0]?.id || '', quantity: 10 }
  ]
  showModal.value = true
}

const addItemLine = () => {
  itemLines.value.push({
    item_id: items.value[0]?.id || '',
    quantity: 1
  })
}

const removeItemLine = (idx: number) => {
  if (itemLines.value.length > 1) {
    itemLines.value.splice(idx, 1)
  }
}

const handleTransactionSubmit = async () => {
  await addTransaction({
    transaction_type: form.value.transaction_type,
    reference_number: form.value.reference_number,
    transaction_date: form.value.transaction_date,
    target_warehouse_id: form.value.target_warehouse_id,
    source_warehouse_id: form.value.source_warehouse_id,
    supplier_id: form.value.supplier_id,
    notes: form.value.notes,
    status: 'completed',
    created_by: form.value.created_by,
    items: itemLines.value.map(l => ({
      item_id: l.item_id,
      quantity: Number(l.quantity)
    }))
  })
  showModal.value = false
}

const filteredTransactions = computed(() => {
  return transactions.value.filter(t => {
    const matchTab = activeTab.value === 'ALL' || t.transaction_type === activeTab.value
    const q = searchQuery.value.toLowerCase()
    const matchQuery = !q || 
      t.transaction_number.toLowerCase().includes(q) || 
      (t.reference_number && t.reference_number.toLowerCase().includes(q))
    return matchTab && matchQuery
  })
})

const getWarehouseName = (id?: string) => {
  return warehouses.value.find(w => w.id === id)?.name || '-'
}

const getSupplierName = (id?: string) => {
  return suppliers.value.find(s => s.id === id)?.name || '-'
}

const getItemName = (id: string) => {
  return items.value.find(i => i.id === id)?.name || 'Material'
}

const getItemUnit = (id: string) => {
  return items.value.find(i => i.id === id)?.unit || 'PCS'
}
</script>
