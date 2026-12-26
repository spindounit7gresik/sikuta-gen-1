<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="hidden md:flex items-center gap-2">
        <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
          History Stok
        </h2>
        <span
          class="text-xs px-2 py-0.5 rounded-full font-normal"
          :style="{ backgroundColor: 'var(--color-badge-bg)', color: 'var(--color-badge-text)' }"
        >
          {{ filteredHistory.length }} transaksi
        </span>
      </div>

      <div class="flex items-center gap-2 w-full sm:w-auto">
        <div class="relative flex-1 sm:w-72">
          <svg
            class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            :style="{ color: 'var(--color-text-tertiary)' }"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari material, PT, dokumen, petugas, blok..."
            class="w-full pl-8 pr-8 py-1.5 border rounded-full text-xs outline-none transition-colors"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-primary)',
              color: 'var(--color-text-primary)'
            }"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs cursor-pointer"
            :style="{ color: 'var(--color-text-tertiary)' }"
            aria-label="Hapus pencarian"
          >
            ✕
          </button>
        </div>

        <button
          type="button"
          @click="exportHistoryCsv"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer hover:border-emerald-500/60 flex-shrink-0"
          :style="{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-primary)'
          }"
          title="Download data tabel ke Excel (CSV)"
        >
          <svg class="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span class="hidden sm:inline">Export Excel</span>
        </button>
      </div>
    </div>

    <!-- FILTER CHIPS: TIPE + GUDANG -->
    <div
      class="px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center gap-2 flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="opt in typeFilters"
          :key="opt.value"
          type="button"
          @click="selectedType = opt.value"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedType === opt.value
            ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          <svg
            v-if="opt.value === 'IN'"
            class="w-3.5 h-3.5"
            :class="selectedType === opt.value ? 'text-white' : 'text-emerald-500'"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
          </svg>
          <svg
            v-else-if="opt.value === 'OUT'"
            class="w-3.5 h-3.5"
            :class="selectedType === opt.value ? 'text-white' : 'text-rose-500'"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 7l10 10M17 17H8M17 17V8" />
          </svg>
          <svg
            v-else-if="opt.value === 'TRANSFER'"
            class="w-3.5 h-3.5"
            :class="selectedType === opt.value ? 'text-white' : 'text-sky-500'"
            fill="none"
            stroke="currentColor"
            stroke-width="2.3"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
          <span>{{ opt.label }}</span>
        </button>
      </div>

      <div class="h-4 w-px hidden sm:block" :style="{ backgroundColor: 'var(--color-border-primary)' }" />

      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="g in ['ALL', 'A', 'B', 'C', 'D']"
          :key="g"
          type="button"
          @click="selectedGudang = g"
          class="px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedGudang === g
            ? { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ g === 'ALL' ? 'Semua Gudang' : `GD ${g}` }}
        </button>
      </div>
    </div>

    <!-- LOG CONTENT -->
    <div class="flex-1 overflow-y-auto p-0 md:p-6">
      <!-- RESPONSIVE APPSHEET TABLE (DESKTOP & MOBILE MATCHING SCREENSHOT 4) -->
      <div class="md:border md:rounded-lg overflow-hidden surface-card">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead>
              <tr
                class="border-b font-medium"
                :style="{ backgroundColor: 'var(--color-table-header-bg)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
              >
                <th class="py-3 px-4">Kode Material</th>
                <th class="py-3 px-4">Perubahan Stok</th>
                <th class="py-3 px-4">Tanggal ↓</th>
                <th class="py-3 px-4">Keterangan</th>
                <th class="py-3 px-4 text-center">Gudang</th>
                <th class="py-3 px-4 text-center">Blok</th>
                <th class="py-3 px-4">SLOC</th>
                <th class="py-3 px-4">Nomor Dokumen</th>
                <th class="py-3 px-4">Petugas</th>
                <th class="py-3 px-4 text-center">Gambar</th>
                <th class="py-3 px-2"></th>
              </tr>
            </thead>
            <tbody :style="{ color: 'var(--color-text-secondary)' }">
              <tr
                v-for="trx in filteredHistory"
                :key="trx.id"
                @click="selectedTrx = trx"
                class="transition-colors border-b cursor-pointer"
                :style="{ borderColor: 'var(--color-table-divider)' }"
                @mouseenter="($event.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-table-row-hover)'"
                @mouseleave="($event.currentTarget as HTMLElement).style.backgroundColor = 'transparent'"
              >
                <td class="py-3 px-4 font-mono font-medium max-w-[240px] truncate" :style="{ color: 'var(--color-text-primary)' }" :title="getMaterialLabel(trx)">
                  {{ getMaterialLabel(trx) }}
                </td>
                <td class="py-3 px-4">
                  <StockDeltaBadge :type="trx.transaction_type" :value="getQtyValue(trx)" />
                </td>
                <td class="py-3 px-4" :style="{ color: 'var(--color-text-secondary)' }">
                  {{ formatDateTime(trx.created_at || trx.transaction_date) }}
                </td>
                <td class="py-3 px-4 max-w-[200px] truncate" :style="{ color: 'var(--color-text-primary)' }">
                  {{ trx.notes || '-' }}
                </td>
                <td class="py-3 px-4 text-center font-medium" :style="{ color: 'var(--color-text-primary)' }">
                  {{ getGudang(trx) }}
                </td>
                <td class="py-3 px-4 text-center font-medium" :style="{ color: 'var(--color-text-primary)' }">
                  {{ getBlok(trx) }}
                </td>
                <td class="py-3 px-4 font-mono" :style="{ color: 'var(--color-text-secondary)' }">
                  {{ getSloc(trx) }}
                </td>
                <td class="py-3 px-4 font-mono" :style="{ color: 'var(--color-text-secondary)' }">
                  {{ trx.reference_number || '-' }}
                </td>
                <td class="py-3 px-4" :style="{ color: 'var(--color-text-primary)' }">
                  {{ trx.created_by || 'Dendi Setiawan' }}
                </td>
                <td class="py-3 px-4 text-center" :style="{ color: 'var(--color-text-tertiary)' }">
                  -
                </td>
                <td class="py-3 px-2 text-right" :style="{ color: 'var(--color-text-tertiary)' }">
                  &gt;
                </td>
              </tr>

              <tr v-if="filteredHistory.length === 0">
                <td colspan="11" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                  Tidak ada riwayat transaksi yang cocok.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- MOBILE CARD LIST (Hidden since compact table above matches AppSheet mobile) -->
      <div class="hidden space-y-3">
        <div
          v-if="filteredHistory.length === 0"
          class="border rounded-lg p-8 text-center text-xs surface-card"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
        >
          Tidak ada riwayat transaksi yang cocok.
        </div>

        <button
          v-for="trx in filteredHistory"
          :key="trx.id"
          type="button"
          @click="selectedTrx = trx"
          class="w-full text-left border rounded-lg p-4 space-y-2 surface-card cursor-pointer"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="text-xs font-mono font-semibold uppercase leading-snug" :style="{ color: 'var(--color-text-primary)' }">
              {{ getMaterialLabel(trx) }}
            </div>
            <StockDeltaBadge :type="trx.transaction_type" :value="getQtyValue(trx)" class="flex-shrink-0" />
          </div>
          <div class="text-xs" :style="{ color: 'var(--color-text-secondary)' }">
            {{ trx.notes || '-' }}
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px]" :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }">
            <span>Gudang {{ getGudang(trx) }} Blok {{ getBlok(trx) }} • {{ getSloc(trx) }}</span>
            <span>{{ trx.created_by || 'Dendi Setiawan' }}</span>
          </div>
        </button>
      </div>
    </div>

    <!-- DETAIL TRANSAKSI MODAL -->
    <div v-if="selectedTrx" class="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs" :style="{ backgroundColor: 'var(--color-surface-overlay)' }">
      <div class="border rounded-lg w-full max-w-lg overflow-hidden shadow-xl" :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }">
        <div class="px-5 py-3.5 border-b flex items-center justify-between" :style="{ borderColor: 'var(--color-border-primary)' }">
          <h3 class="text-sm font-semibold" :style="{ color: 'var(--color-text-primary)' }">
            Detail History Transaksi
          </h3>
          <button @click="selectedTrx = null" class="text-sm cursor-pointer" :style="{ color: 'var(--color-text-tertiary)' }">✕</button>
        </div>

        <div class="p-5 space-y-3 text-xs sm:text-sm">
          <div>
            <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
            <div class="flex items-center justify-between gap-2 mt-0.5">
              <div class="font-mono font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ getMaterialLabel(selectedTrx) }}</div>
              <button
                type="button"
                @click="copyVal(getMaterialLabel(selectedTrx), 'Kode material')"
                class="px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer hover:opacity-80 flex-shrink-0"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
              >
                Salin
              </button>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="text-xs mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Perubahan Stok</div>
              <StockDeltaBadge :type="selectedTrx.transaction_type" :value="getQtyValue(selectedTrx)" size="md" />
            </div>
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ formatDateTime(selectedTrx.created_at || selectedTrx.transaction_date) }}</div>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ getGudang(selectedTrx) }}</div>
            </div>
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ getBlok(selectedTrx) }}</div>
            </div>
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">SLOC</div>
              <div class="font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ getSloc(selectedTrx) }}</div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Nomor Dokumen</div>
              <div class="font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ selectedTrx.reference_number || '-' }}</div>
            </div>
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Petugas</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedTrx.created_by || 'Dendi Setiawan' }}</div>
            </div>
          </div>
          <div>
            <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Keterangan</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedTrx.notes || '-' }}</div>
          </div>
        </div>

        <div class="px-5 py-3 border-t flex justify-end" :style="{ borderColor: 'var(--color-border-secondary)' }">
          <button type="button" @click="selectedTrx = null" class="btn-appsheet-cancel">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useToast } from '~/composables/useToast'
import type { StockTransaction } from '~/types/inventory'
import { parseSikutaTimestamp, matchesSmartSearch, formatSikutaDateTime } from '~/utils/dateSort'
import { downloadCsv, formatExportDateStamp } from '~/utils/exportCsv'

const { transactions, items, initStore } = useWarehouse()
const { showSuccess, showError } = useToast()
const searchQuery = ref('')
const selectedType = ref('ALL')
const selectedGudang = ref('ALL')
const selectedTrx = ref<StockTransaction | null>(null)

const typeFilters = [
  { label: 'Semua', value: 'ALL' },
  { label: 'Masuk', value: 'IN' },
  { label: 'Keluar / Muat', value: 'OUT' },
  { label: 'Transfer / Adjustment', value: 'TRANSFER' }
]

const findRelatedItem = (trx: StockTransaction) => {
  const firstId = trx.items?.[0]?.item_id
  return firstId ? items.value.find(i => i.id === firstId) : undefined
}

const getMaterialLabel = (trx: StockTransaction) => {
  if (trx.kode_material) return trx.kode_material
  const item = findRelatedItem(trx)
  return item ? `${item.name} ${item.sku}` : trx.transaction_number
}

const getGudang = (trx: StockTransaction) => {
  return trx.gudang || findRelatedItem(trx)?.gudang || '-'
}

const getBlok = (trx: StockTransaction) => {
  return trx.blok || findRelatedItem(trx)?.blok || '-'
}

const getSloc = (trx: StockTransaction) => {
  return trx.sloc || findRelatedItem(trx)?.sloc || '-'
}

const getQtyValue = (trx: StockTransaction) => {
  return trx.items?.reduce((sum, l) => sum + Number(l.quantity || 0), 0) || 0
}

const formatDateTime = (val?: string) => {
  return formatSikutaDateTime(val, true)
}

const filteredHistory = computed(() => {
  const list = transactions.value.filter(t => {
    if (selectedType.value !== 'ALL') {
      if (selectedType.value === 'TRANSFER') {
        if (t.transaction_type !== 'TRANSFER' && t.transaction_type !== 'ADJUSTMENT') return false
      } else if (t.transaction_type !== selectedType.value) {
        return false
      }
    }

    if (selectedGudang.value !== 'ALL') {
      if (getGudang(t).toUpperCase() !== selectedGudang.value) return false
    }

    return matchesSmartSearch(searchQuery.value, [
      getMaterialLabel(t),
      t.transaction_number,
      t.reference_number,
      t.notes,
      t.created_by,
      `gudang ${getGudang(t)}`,
      `blok ${getBlok(t)}`,
      getSloc(t),
      t.transaction_date,
      t.created_at
    ])
  })

  return [...list].sort((a, b) => {
    const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
    const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
    return tb - ta
  })
})

const copyVal = async (val: string, label: string) => {
  if (!import.meta.client || !val) return
  try {
    await navigator.clipboard.writeText(val)
    showSuccess(`${label} "${val}" disalin!`)
  } catch {
    showError('Gagal menyalin ke clipboard')
  }
}

const exportHistoryCsv = () => {
  if (filteredHistory.value.length === 0) {
    showError('Tidak ada data untuk di-export.')
    return
  }
  const headers = ['Kode Material', 'Tipe', 'Perubahan Stok', 'Tanggal', 'Keterangan', 'Gudang', 'Blok', 'SLOC', 'Nomor Dokumen', 'Petugas']
  const rows = filteredHistory.value.map(t => {
    const qty = getQtyValue(t)
    const signed = t.transaction_type === 'OUT' ? -qty : qty
    return [
      getMaterialLabel(t),
      t.transaction_type,
      signed,
      formatDateTime(t.created_at || t.transaction_date),
      t.notes || '-',
      getGudang(t),
      getBlok(t),
      getSloc(t),
      t.reference_number || '-',
      t.created_by || 'Dendi Setiawan'
    ]
  })
  downloadCsv(`SIKUTA-History-Stok-${formatExportDateStamp()}.csv`, headers, rows)
  showSuccess(`${rows.length} baris History Stok berhasil di-export ke CSV/Excel!`)
}

onMounted(() => {
  initStore()
})
</script>
