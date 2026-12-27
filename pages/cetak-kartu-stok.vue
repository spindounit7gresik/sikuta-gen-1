<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- TOP CONTROL BAR (HIDDEN WHEN PRINTING) -->
    <div
      class="no-print min-h-14 px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <h2 class="text-base font-bold tracking-tight truncate" :style="{ color: 'var(--color-text-primary)' }">
          Cetak Kartu Stok Fisik
        </h2>
        <span
          class="text-xs px-2.5 py-0.5 rounded-full font-mono font-semibold flex-shrink-0"
          style="background-color: rgba(229, 57, 53, 0.1); color: #dc2626;"
        >
          {{ cardsToRender.length }} kartu
        </span>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <label class="inline-flex items-center gap-1.5 text-xs cursor-pointer select-none px-2.5 py-1.5 rounded-lg border" :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)', backgroundColor: 'var(--color-surface-secondary)' }">
          <input v-model="includeBlankRows" type="checkbox" class="accent-red-600" />
          <span>Baris kosong tulis tangan</span>
        </label>

        <button
          type="button"
          :disabled="cardsToRender.length === 0 || isLoadingHistories || isExportingExcel"
          @click="handleExportExcel"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-sm cursor-pointer transition-all hover:opacity-95 active:scale-95 disabled:opacity-50"
          style="background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{{ isExportingExcel ? 'Membuat Excel...' : 'Export Excel (.xlsx)' }}</span>
        </button>

        <button
          type="button"
          :disabled="cardsToRender.length === 0 || isLoadingHistories"
          @click="handlePrint"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm cursor-pointer transition-all hover:opacity-95 active:scale-95 disabled:opacity-50"
          style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          <span>{{ isLoadingHistories ? 'Memuat Riwayat...' : 'Cetak / Simpan PDF' }}</span>
        </button>
      </div>
    </div>

    <!-- FILTER PANEL: GUDANG + SLOC/BLOK + PIPA (HIDDEN WHEN PRINTING) -->
    <div
      class="no-print px-4 sm:px-6 py-3.5 border-b space-y-3 flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <!-- 1. GUDANG -->
        <div>
          <label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" :style="{ color: 'var(--color-text-tertiary)' }">
            1. Gudang
          </label>
          <div class="grid grid-cols-4 gap-1.5">
            <button
              v-for="g in ['A', 'B', 'C', 'D']"
              :key="g"
              type="button"
              @click="selectGudang(g)"
              class="py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all"
              :style="selectedGudang === g
                ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
                : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
            >
              GD {{ g }}
            </button>
          </div>
        </div>

        <!-- 2. SLOC / BLOK -->
        <div>
          <label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" :style="{ color: 'var(--color-text-tertiary)' }">
            2. SLOC / Blok Gudang {{ selectedGudang }}
          </label>
          <select
            v-model="selectedSlocBlok"
            class="appsheet-input !py-2 text-xs font-semibold cursor-pointer"
          >
            <option value="">-- Pilih SLOC / Blok --</option>
            <option v-for="opt in slocOptionsInGudang" :key="opt.key" :value="opt.key">
              {{ opt.sloc }} (BLOK {{ opt.blok }}) — {{ opt.count }} pipa
            </option>
          </select>
        </div>

        <!-- 3. PILIH PIPA (SEMUA DI SLOC / SPESIFIK) -->
        <div>
          <label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" :style="{ color: 'var(--color-text-tertiary)' }">
            3. Pipa di SLOC Terpilih
          </label>
          <select
            v-model="selectedItemId"
            :disabled="!selectedSlocBlok"
            class="appsheet-input !py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <option value="ALL">Semua Pipa di SLOC ini ({{ pipesInSelectedSloc.length }} kartu)</option>
            <option v-for="p in pipesInSelectedSloc" :key="p.id" :value="p.id">
              {{ p.name }} — {{ p.sku }} ({{ p.current_stock }} PC)
            </option>
          </select>
        </div>

        <!-- 4. FILTER STOK -->
        <div>
          <label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" :style="{ color: 'var(--color-text-tertiary)' }">
            4. Filter Tumpukan
          </label>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              @click="onlyActiveStock = true"
              class="flex-1 py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all"
              :style="onlyActiveStock
                ? { backgroundColor: '#15803d', borderColor: '#15803d', color: '#ffffff' }
                : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              Stok &gt; 0
            </button>
            <button
              type="button"
              @click="onlyActiveStock = false"
              class="flex-1 py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all"
              :style="!onlyActiveStock
                ? { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8', color: '#ffffff' }
                : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              Semua
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- PREVIEW & PRINTABLE AREA -->
    <div class="flex-1 overflow-y-auto p-4 sm:p-6 print-area-wrapper">
      <!-- EMPTY STATE -->
      <div
        v-if="!selectedSlocBlok"
        class="no-print max-w-xl mx-auto mt-10 border rounded-2xl p-8 text-center surface-card space-y-3"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <div class="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-white shadow-md" style="background: linear-gradient(135deg, #0f172a 0%, #7f1d1d 100%);">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        </div>
        <h3 class="text-base font-bold" :style="{ color: 'var(--color-text-primary)' }">
          Pilih Gudang &amp; SLOC untuk Mencetak Kartu Stok
        </h3>
        <p class="text-xs leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
          Anda dapat mencetak <strong>1 kartu stok</strong> untuk pipa tertentu atau <strong>sekaligus seluruh pipa aktif</strong> dalam satu SLOC / Blok (otomatis terpisah 1 lembar A4 per kartu).
        </p>
      </div>

      <div
        v-else-if="cardsToRender.length === 0"
        class="no-print max-w-xl mx-auto mt-10 border rounded-2xl p-8 text-center surface-card"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <p class="text-sm font-medium" :style="{ color: 'var(--color-text-primary)' }">
          Tidak ada pipa pada SLOC ini sesuai filter. Coba ubah filter ke <strong>Semua</strong>.
        </p>
      </div>

      <!-- OFFICIAL SPINDO KARTU STOK SHEETS (A4 PRINT READY) -->
      <div v-else class="space-y-8 print:space-y-0">
        <section
          v-for="(card, cardIdx) in cardsToRender"
          :key="card.item.id"
          class="kartu-stok-sheet mx-auto bg-white text-black border border-gray-300 shadow-lg rounded-xl p-6 sm:p-8 print:shadow-none print:border-none print:rounded-none print:p-0"
          :class="{ 'print-page-break': cardIdx < cardsToRender.length - 1 }"
        >
          <!-- OFFICIAL SPINDO TEMPLATE (EXACT MATCH TO WHS / S-I,II / 06 GOOGLE SHEETS) -->
          <div
            class="border-[1.5px] border-black text-black bg-white"
            style="font-family: 'Times New Roman', Times, Georgia, serif;"
          >
            <!-- ROW 1: LOGO + COMPANY NAME + FORM INFO -->
            <div class="grid grid-cols-12 border-b border-black">
              <div class="col-span-2 p-2 border-r border-black flex items-center justify-center">
                <img src="/icon-192.png" alt="SPINDO" class="h-12 w-auto object-contain" />
              </div>
              <div class="col-span-7 px-3 py-2 border-r border-black flex flex-col items-center justify-center text-center">
                <div class="text-[13px] font-normal tracking-normal leading-snug">
                  PT. STEEL PIPE INDUSTRY OF INDONESIA, Tbk
                </div>
                <div class="text-[13px] font-normal tracking-[0.18em] mt-0.5">
                  ( S P I N D O )
                </div>
              </div>
              <div class="col-span-3 text-[11px] flex flex-col justify-center divide-y divide-black">
                <div class="px-2 py-0.5 flex items-center">
                  <span class="w-14 flex-shrink-0">No Form</span>
                  <span class="whitespace-nowrap">: WHS / S-I,II / 06</span>
                </div>
                <div class="px-2 py-0.5 flex items-center">
                  <span class="w-14 flex-shrink-0">Revisi</span>
                  <span>: 0</span>
                </div>
                <div class="px-2 py-0.5 flex items-center">
                  <span class="w-14 flex-shrink-0">Halaman</span>
                  <span>: {{ cardIdx + 1 }} &nbsp;&nbsp; dari &nbsp;&nbsp; {{ cardsToRender.length }}</span>
                </div>
              </div>
            </div>

            <!-- ROW 2: CENTERED SUB-TITLE BANNER -->
            <div class="px-3 py-1.5 border-b border-black text-center text-[13px] font-bold uppercase leading-snug">
              <div>REKAPITULASI : CONTROL OF PRODUCT GOODS STOCK /</div>
              <div>PENGENDALIAN STOCK PRODUCT GOODS</div>
            </div>

            <!-- ROW 3: MATERIAL & LOKASI METADATA -->
            <div class="grid grid-cols-12 text-[11.5px] border-b border-black">
              <div class="col-span-8 px-4 py-1.5 border-r border-black space-y-0.5">
                <div class="flex items-baseline">
                  <span class="w-36 flex-shrink-0 uppercase">JENIS PRODUCT</span>
                  <span class="w-5 flex-shrink-0 text-center">:</span>
                  <span class="flex-1">{{ card.meta.jenis }}</span>
                </div>
                <div class="flex items-baseline">
                  <span class="w-36 flex-shrink-0 uppercase">KODE MATERIAL</span>
                  <span class="w-5 flex-shrink-0 text-center">:</span>
                  <span class="flex-1">{{ card.item.sku }}</span>
                </div>
                <div class="flex items-baseline">
                  <span class="w-36 flex-shrink-0 uppercase">DESCRIPTION</span>
                  <span class="w-5 flex-shrink-0 text-center">:</span>
                  <span class="flex-1">{{ card.meta.deskripsi }}</span>
                </div>
                <div class="flex items-baseline">
                  <span class="w-36 flex-shrink-0 uppercase">UKURAN</span>
                  <span class="w-5 flex-shrink-0 text-center">:</span>
                  <span class="flex-1">{{ card.meta.ukuran }}</span>
                </div>
              </div>

              <div class="col-span-4 flex flex-col">
                <div class="py-1 text-center uppercase border-b border-black">
                  LOKASI
                </div>
                <div class="px-2.5 py-1 space-y-0.5 flex-1">
                  <div class="flex items-baseline">
                    <span class="w-24 flex-shrink-0 uppercase">GUDANG NO.</span>
                    <span class="w-4 flex-shrink-0 text-center">:</span>
                    <span class="flex-1">{{ card.item.sloc || `GD ${card.item.gudang || 'A'}` }}</span>
                  </div>
                  <div class="flex items-baseline">
                    <span class="w-24 flex-shrink-0 uppercase">BLOK</span>
                    <span class="w-4 flex-shrink-0 text-center">:</span>
                    <span class="flex-1">{{ card.item.blok || 'A1' }}</span>
                  </div>
                  <div class="flex items-baseline">
                    <span class="w-24 flex-shrink-0 uppercase">CLASS</span>
                    <span class="w-4 flex-shrink-0 text-center">:</span>
                    <span class="flex-1">{{ card.meta.kelas }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- ROW 4: OFFICIAL 2-ROW MERGED LEDGER TABLE (EXACT TIMES NEW ROMAN & CENTERED) -->
            <table class="ks-ledger-table w-full border-collapse text-[11.5px] bg-white">
              <thead>
                <tr class="bg-white border-b border-black text-center font-bold uppercase">
                  <th rowspan="2" class="border-r border-black py-1.5 px-2 w-[13%]">TANGGAL</th>
                  <th rowspan="2" class="border-r border-black py-1.5 px-2 w-[39%] tracking-[0.18em]">K E T E R A N G A N</th>
                  <th colspan="3" class="border-r border-b border-black py-1 px-2 w-[30%]">STOK PIPA</th>
                  <th rowspan="2" class="py-1.5 px-2 w-[18%]">PETUGAS</th>
                </tr>
                <tr class="bg-white border-b border-black text-center font-bold uppercase text-[11px]">
                  <th class="border-r border-black py-1 px-1 w-[10%]">MASUK</th>
                  <th class="border-r border-black py-1 px-1 w-[10%]">KELUAR</th>
                  <th class="border-r border-black py-1 px-1 w-[10%]">SISA</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in card.rows"
                  :key="row.id"
                  class="border-b border-black text-center"
                >
                  <td class="border-r border-black py-1 px-1.5 whitespace-nowrap">{{ row.tanggal }}</td>
                  <td class="border-r border-black py-1 px-2 break-words">{{ row.keterangan }}</td>
                  <td class="border-r border-black py-1 px-1.5">{{ row.masuk }}</td>
                  <td class="border-r border-black py-1 px-1.5">{{ row.keluar }}</td>
                  <td class="border-r border-black py-1 px-1.5">{{ formatComma(row.saldo) }}</td>
                  <td class="py-1 px-1.5">{{ row.petugas }}</td>
                </tr>

                <tr v-if="card.rows.length === 0" class="border-b border-black">
                  <td colspan="6" class="py-3 text-center text-gray-500 italic">
                    Belum ada riwayat transaksi tercatat untuk tumpukan ini.
                  </td>
                </tr>

                <!-- BLANK ROWS FOR MANUAL HANDWRITING -->
                <template v-if="includeBlankRows">
                  <tr v-for="n in blankRowCount(card.rows.length)" :key="`blank-${n}`" class="border-b border-black h-6">
                    <td class="border-r border-black"></td>
                    <td class="border-r border-black"></td>
                    <td class="border-r border-black"></td>
                    <td class="border-r border-black"></td>
                    <td class="border-r border-black"></td>
                    <td></td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useWarehouse } from '~/composables/useWarehouse'
import { useMasterData } from '~/composables/useMasterData'
import { useToast } from '~/composables/useToast'
import { parseSikutaTimestamp } from '~/utils/dateSort'
import { printKartuStokDocument, exportKartuStokExcel } from '~/utils/kartuStokExport'
import type { InventoryItem, StockTransaction } from '~/types/inventory'

const route = useRoute()
const { items, initStore } = useWarehouse()
const { masterProducts, loadMasterData } = useMasterData()
const { showSuccess, showError } = useToast()

const selectedGudang = ref('A')
const selectedSlocBlok = ref('')
const selectedItemId = ref('ALL')
const onlyActiveStock = ref(true)
const includeBlankRows = ref(true)
const isLoadingHistories = ref(false)
const isExportingExcel = ref(false)

// Cache of full transactions per item key (sku:gudang:blok)
const historyCache = ref<Record<string, StockTransaction[]>>({})

const todayStr = computed(() => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
})

const slocOptionsInGudang = computed(() => {
  const map = new Map<string, { key: string; sloc: string; blok: string; count: number }>()
  for (const it of items.value) {
    if ((it.gudang || 'A').toUpperCase() !== selectedGudang.value) continue
    if (onlyActiveStock.value && Number(it.current_stock || 0) <= 0) continue
    const blok = (it.blok || 'A1').toUpperCase()
    const sloc = (it.sloc || '-').toUpperCase()
    const key = `${sloc}|||${blok}`
    if (!map.has(key)) {
      map.set(key, { key, sloc, blok, count: 0 })
    }
    map.get(key)!.count++
  }
  return Array.from(map.values()).sort((a, b) => a.sloc.localeCompare(b.sloc) || a.blok.localeCompare(b.blok))
})

const pipesInSelectedSloc = computed(() => {
  if (!selectedSlocBlok.value) return []
  const [targetSloc, targetBlok] = selectedSlocBlok.value.split('|||')
  return items.value
    .filter(it => {
      if ((it.gudang || 'A').toUpperCase() !== selectedGudang.value) return false
      if (onlyActiveStock.value && Number(it.current_stock || 0) <= 0) return false
      const blok = (it.blok || 'A1').toUpperCase()
      const sloc = (it.sloc || '-').toUpperCase()
      return sloc === targetSloc && blok === targetBlok
    })
    .sort((a, b) => Number(b.current_stock || 0) - Number(a.current_stock || 0))
})

const selectedItems = computed<InventoryItem[]>(() => {
  if (!selectedSlocBlok.value) return []
  if (selectedItemId.value === 'ALL') return pipesInSelectedSloc.value
  const found = pipesInSelectedSloc.value.find(p => p.id === selectedItemId.value)
  return found ? [found] : []
})

const selectGudang = (g: string) => {
  selectedGudang.value = g
  selectedSlocBlok.value = ''
  selectedItemId.value = 'ALL'
}

const getCacheKey = (it: InventoryItem) =>
  `${(it.sku || '').toUpperCase()}:${(it.gudang || 'A').toUpperCase()}:${(it.blok || 'A1').toUpperCase()}`

const loadHistoriesForSelected = async () => {
  const targets = selectedItems.value.filter(it => !historyCache.value[getCacheKey(it)])
  if (targets.length === 0) return
  isLoadingHistories.value = true
  try {
    await Promise.all(
      targets.map(async (it) => {
        const key = getCacheKey(it)
        try {
          const res = await $fetch<{ transactions: StockTransaction[] }>('/api/transactions/by-item', {
            query: {
              sku: it.sku,
              gudang: it.gudang || 'A',
              blok: it.blok || 'A1'
            }
          })
          historyCache.value[key] = Array.isArray(res?.transactions) ? res.transactions : []
        } catch {
          historyCache.value[key] = []
        }
      })
    )
  } finally {
    isLoadingHistories.value = false
  }
}

watch(selectedItems, () => {
  loadHistoriesForSelected()
}, { immediate: true })

const formatComma = (n: number) => {
  return new Intl.NumberFormat('en-US').format(Number(n || 0))
}

const formatShortDate = (raw?: string) => {
  if (!raw) return '-'
  const ts = parseSikutaTimestamp(raw)
  if (!ts) return String(raw).slice(0, 10)
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

const cardsToRender = computed(() => {
  return selectedItems.value.map((it) => {
    const prod = masterProducts.value.find(p => p.kodeProduk.toUpperCase() === (it.sku || '').toUpperCase())
    const key = getCacheKey(it)
    const rawTrx = historyCache.value[key] || []

    // Sort strictly chronological (oldest -> newest) just like official Kartu Stok
    const sorted = [...rawTrx].sort((a, b) => {
      const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
      const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
      if (ta !== tb) return ta - tb
      return String(a.id || '').localeCompare(String(b.id || ''))
    })

    let runningSaldo = 0
    const rows = sorted.map((t) => {
      const qty = t.items?.reduce((s, l) => s + Number(l.quantity || 0), 0) || 0
      const masuk = t.masuk !== undefined && t.masuk !== null ? Number(t.masuk) : (t.transaction_type === 'IN' ? qty : 0)
      const keluar = t.keluar !== undefined && t.keluar !== null ? Number(t.keluar) : (t.transaction_type === 'OUT' ? qty : 0)
      runningSaldo += (masuk - keluar)
      const docPart = t.reference_number && t.reference_number !== '-' ? ` (${t.reference_number})` : ''
      return {
        id: t.id,
        tanggal: formatShortDate(t.transaction_date || t.created_at),
        keterangan: `${t.notes || '-'}${docPart}`,
        masuk,
        keluar,
        saldo: runningSaldo,
        petugas: t.created_by || ''
      }
    })

    return {
      item: it,
      meta: {
        jenis: prod?.jenis || it.category || '-',
        deskripsi: prod?.deskripsi || it.name || '-',
        ukuran: prod?.ukuran || '-',
        kelas: prod?.kelas || '-'
      },
      rows,
      finalSaldo: rows.length > 0 ? runningSaldo : Number(it.current_stock || 0)
    }
  })
})

const blankRowCount = (existingCount: number) => {
  if (existingCount >= 18) return 4
  return Math.max(6, 18 - existingCount)
}

const buildExportTitle = () => {
  if (!selectedSlocBlok.value) return 'Kartu Stok SPINDO'
  const [sloc, blok] = selectedSlocBlok.value.split('|||')
  return `${sloc} (BLOK ${blok})`
}

const handlePrint = () => {
  if (cardsToRender.value.length === 0) return
  printKartuStokDocument(cardsToRender.value, {
    includeBlankRows: includeBlankRows.value,
    title: buildExportTitle()
  })
}

const handleExportExcel = async () => {
  if (cardsToRender.value.length === 0 || isExportingExcel.value) return
  isExportingExcel.value = true
  try {
    const filename = `${buildExportTitle()}.xlsx`
    await exportKartuStokExcel(cardsToRender.value, filename, {
      includeBlankRows: includeBlankRows.value
    })
    showSuccess(`File Excel "${filename}" (${cardsToRender.value.length} sheet) berhasil diunduh!`)
  } catch (err) {
    console.error('Export Excel Kartu Stok error:', err)
    showError('Gagal membuat file Excel. Silakan coba lagi.')
  } finally {
    isExportingExcel.value = false
  }
}

onMounted(async () => {
  await Promise.all([initStore(), loadMasterData()])

  // Support deep-link from History Pipa Drawer: /cetak-kartu-stok?sku=...&gudang=...&blok=...&sloc=...
  const qGudang = String(route.query.gudang || '').trim().toUpperCase()
  const qBlok = String(route.query.blok || '').trim().toUpperCase()
  const qSloc = String(route.query.sloc || '').trim().toUpperCase()
  const qSku = String(route.query.sku || '').trim().toUpperCase()

  if (qGudang && ['A', 'B', 'C', 'D'].includes(qGudang)) {
    selectedGudang.value = qGudang
  }

  if (qSku) {
    onlyActiveStock.value = false
    const matched = items.value.find(it =>
      (it.sku || '').toUpperCase() === qSku &&
      (!qGudang || (it.gudang || 'A').toUpperCase() === qGudang) &&
      (!qBlok || (it.blok || 'A1').toUpperCase() === qBlok)
    )
    if (matched) {
      selectedGudang.value = (matched.gudang || 'A').toUpperCase()
      const sloc = (matched.sloc || qSloc || '-').toUpperCase()
      const blok = (matched.blok || 'A1').toUpperCase()
      selectedSlocBlok.value = `${sloc}|||${blok}`
      selectedItemId.value = matched.id
      return
    }
  }

  if (qSloc && qBlok) {
    selectedSlocBlok.value = `${qSloc}|||${qBlok}`
  }
})
</script>

<style scoped>
.kartu-stok-sheet {
  max-width: 210mm;
}

.ks-ledger-table {
  border-collapse: collapse;
}

.ks-ledger-table th,
.ks-ledger-table td {
  border: 1px solid #000000 !important;
}

@media print {
  .kartu-stok-sheet {
    max-width: none !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 10mm !important;
    box-shadow: none !important;
    border: none !important;
  }

  .ks-ledger-table thead {
    display: table-header-group;
  }

  .ks-ledger-table tr {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .print-page-break {
    page-break-after: always;
    break-after: page;
  }
}
</style>
