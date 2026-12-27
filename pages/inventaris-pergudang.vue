<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER: STATE 1 (PILIH GD1 - GD4 - DESKTOP ONLY) -->
    <div
      v-if="!selectedGd"
      class="hidden md:flex h-14 px-4 sm:px-6 border-b items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
        Inventaris Pergudang
      </h2>
    </div>

    <!-- SUB-HEADER: STATE 2 & 3 (BREADCRUMB + SEARCH + PENERIMAAN) -->
    <div
      v-else
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :class="selectedPipe ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-1.5 text-sm sm:text-base min-w-0">
        <button
          @click="backToGdSelector"
          type="button"
          class="hover:underline cursor-pointer truncate"
          :style="{ color: 'var(--color-text-secondary)' }"
        >
          Inventaris Pergudang
        </button>
        <span :style="{ color: 'var(--color-text-tertiary)' }">&gt;</span>
        <span class="font-medium truncate" :style="{ color: 'var(--color-text-primary)' }">
          Inventaris {{ selectedGd.code }}
        </span>
      </div>

      <div class="flex items-center gap-2 w-full sm:w-auto">
        <div class="relative flex-1 sm:w-64">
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
            :placeholder="`Cari material, blok, SLOC di ${selectedGd.code}...`"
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
          @click="openActionModal('PENERIMAAN')"
          type="button"
          class="flex items-center gap-1.5 px-3.5 py-1.5 rounded font-medium text-xs text-white transition-all shadow-xs cursor-pointer hover:opacity-90 flex-shrink-0"
          :style="{ backgroundColor: '#E53935' }"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>Penerimaan</span>
        </button>
      </div>
    </div>

    <!-- FILTER BAR (STATE 2 & 3): STATUS STOK + BLOK -->
    <div
      v-if="selectedGd"
      class="px-4 sm:px-6 py-2 border-b flex-wrap items-center gap-2 flex-shrink-0"
      :class="selectedPipe ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <button
        v-for="st in [{ v: 'ALL', l: 'Semua Stok' }, { v: 'IN_STOCK', l: 'Ada Stok (> 0)' }, { v: 'EMPTY', l: 'Kosong / Minus (≤ 0)' }]"
        :key="st.v"
        type="button"
        @click="stockStatusFilter = st.v"
        class="px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
        :style="stockStatusFilter === st.v
          ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
          : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
      >
        {{ st.l }}
      </button>

      <select
        v-model="selectedBlokFilter"
        class="px-3 py-1 rounded-full text-xs font-medium border outline-none cursor-pointer"
        :style="{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border-primary)',
          color: 'var(--color-text-primary)'
        }"
      >
        <option value="ALL">Semua Blok</option>
        <option v-for="b in availableBloksInGd" :key="b" :value="b">Blok {{ b }}</option>
      </select>
    </div>

    <!-- TOAST -->
    <div
      v-if="toastMessage"
      class="mx-4 sm:mx-6 mt-3 px-4 py-2 rounded-lg border text-xs flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: '#bbf7d0', color: '#15803d' }"
    >
      <span>✓ {{ toastMessage }}</span>
      <button @click="toastMessage = ''" class="cursor-pointer">✕</button>
    </div>

    <!-- STATE 1 BODY: 4 GREEN WAREHOUSE CARDS (UPGRADED FRIENDLY UI) -->
    <div v-if="!selectedGd" class="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10">
      <div class="max-w-4xl mx-auto space-y-4">
        <div
          class="border rounded-2xl p-5 md:p-6 surface-card"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="mb-4">
            <h3 class="text-base font-bold" :style="{ color: 'var(--color-text-primary)' }">
              Pilih Area Gudang
            </h3>
            <p class="text-xs mt-0.5" :style="{ color: 'var(--color-text-secondary)' }">
              Ketuk salah satu gudang di bawah untuk melihat seluruh daftar stok pipa di area tersebut.
            </p>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <button
              v-for="gd in gdOptions"
              :key="gd.code"
              type="button"
              @click="selectGd(gd)"
              class="flex flex-col items-center gap-2.5 p-4 rounded-2xl border transition-all duration-200 group cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-95"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
            >
              <div
                class="w-13 h-13 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
                style="background: linear-gradient(135deg, #10B981 0%, #059669 100%);"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M4 10h16M5 10v11M19 10v11M9 21v-6a2 2 0 012-2h2a2 2 0 012 2v6M3 10l9-6 9 6" />
                </svg>
              </div>
              <div class="text-center">
                <div class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">
                  {{ gd.label }}
                </div>
                <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                  Gudang {{ gd.gudangLetter }}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- STATE 2 & 3 BODY: TABLE (GAMBAR 2) + SPLIT VIEW RESIZABLE DETAIL (GAMBAR 3) -->
    <div
      v-else
      ref="splitContainerRef"
      class="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden p-4 sm:p-6"
      :class="{ 'select-none': isResizing, 'gap-5': !selectedPipe }"
    >
      <!-- LEFT: TABLE (DESKTOP) / CARDS (MOBILE) -->
      <div
        class="overflow-y-auto min-h-0"
        :class="selectedPipe
          ? 'hidden lg:block lg:flex-shrink-0 pr-1'
          : 'flex-1'"
        :style="selectedPipe ? { width: `${leftPaneWidth}%` } : undefined"
      >
        <!-- DESKTOP TABLE -->
        <div class="hidden md:block border rounded-lg overflow-hidden surface-card">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs whitespace-nowrap">
              <thead>
                <tr
                  class="border-b font-medium"
                  :style="{ backgroundColor: 'var(--color-table-header-bg)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                >
                  <th class="py-3 px-4">Kode Material</th>
                  <th class="py-3 px-4">Gudangblok</th>
                  <th class="py-3 px-4">Tanggal Masuk Tumpukan</th>
                  <th class="py-3 px-4">SLOC</th>
                  <th class="py-3 px-4 text-right">Total Stok</th>
                  <th class="py-3 px-4">Jumlah Bendel</th>
                  <th class="py-3 px-4 text-right">TONASE (KG)</th>
                  <th class="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody :style="{ color: 'var(--color-text-secondary)' }">
                <tr
                  v-for="item in filteredGdItems"
                  :key="item.id"
                  @click="selectedPipeId = item.id"
                  class="transition-colors border-b cursor-pointer"
                  :style="selectedPipe?.id === item.id
                    ? { backgroundColor: 'var(--color-table-row-hover)', borderColor: '#E53935' }
                    : { borderColor: 'var(--color-table-divider)' }"
                  @mouseenter="($event.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-table-row-hover)'"
                  @mouseleave="selectedPipe?.id !== item.id ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'transparent') : null"
                >
                  <td class="py-3 px-4 font-medium uppercase max-w-[260px] truncate" :style="{ color: 'var(--color-text-primary)' }" :title="`${item.name} ${item.sku}`">
                    {{ item.name }} {{ item.sku }}
                  </td>
                  <td class="py-3 px-4" :style="{ color: 'var(--color-text-primary)' }">
                    Gudang {{ item.gudang || selectedGd.gudangLetter }} Blok {{ item.blok || 'A1' }}
                  </td>
                  <td class="py-3 px-4" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ formatShortDate(item.tanggal_masuk_tumpukan) }}
                  </td>
                  <td class="py-3 px-4 font-mono" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ item.sloc || 'AAAA' }}
                  </td>
                  <td class="py-3 px-4 text-right font-medium" :style="{ color: 'var(--color-text-primary)' }">
                    {{ formatNumber(item.current_stock) }}
                  </td>
                  <td class="py-3 px-4" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ formatBendel(item.current_stock) }}
                  </td>
                  <td class="py-3 px-4 text-right font-mono" :style="{ color: 'var(--color-text-primary)' }">
                    {{ formatTonase(item) }}
                  </td>
                  <td class="py-3 px-2 text-right" :style="{ color: 'var(--color-text-tertiary)' }">
                    &gt;
                  </td>
                </tr>

                <tr v-if="filteredGdItems.length === 0">
                  <td colspan="8" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Belum ada material di {{ selectedGd.label }} (Gudang {{ selectedGd.gudangLetter }}).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- MOBILE CARD LIST -->
        <div class="md:hidden space-y-3">
          <div
            v-if="filteredGdItems.length === 0"
            class="border rounded-lg p-8 text-center text-xs surface-card"
            :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
          >
            Belum ada material di {{ selectedGd.label }}.
          </div>

          <button
            v-for="item in filteredGdItems"
            :key="item.id"
            type="button"
            @click="selectedPipeId = item.id"
            class="w-full text-left border rounded-lg p-4 space-y-1.5 surface-card cursor-pointer"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="text-xs font-semibold uppercase" :style="{ color: 'var(--color-text-primary)' }">
              {{ item.name }} {{ item.sku }}
            </div>
            <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
              Gudang {{ item.gudang || selectedGd.gudangLetter }} Blok {{ item.blok || 'A1' }} • SLOC {{ item.sloc || 'AAAA' }}
            </div>
            <div class="flex justify-between pt-2 border-t text-xs" :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-secondary)' }">
              <span>{{ formatNumber(item.current_stock) }} {{ item.unit }} ({{ formatBendel(item.current_stock) }})</span>
              <span>{{ formatTonase(item) }} KG</span>
            </div>
          </button>
        </div>
      </div>

      <!-- VERTICAL RESIZER -->
      <div
        v-if="selectedPipe"
        @mousedown.prevent="startResize"
        @touchstart.prevent="startResize"
        @dblclick="resetSplitWidth"
        class="hidden lg:flex w-4 flex-shrink-0 cursor-col-resize items-center justify-center group select-none"
        title="Geser kiri/kanan untuk ubah ukuran (klik 2x untuk reset)"
      >
        <div
          class="w-1 h-14 rounded-full transition-all group-hover:h-20"
          :style="{ backgroundColor: isResizing ? '#E53935' : 'var(--color-border-primary)' }"
        ></div>
      </div>

      <!-- RIGHT: DETAIL PANEL (GAMBAR 3) -->
      <div
        v-if="selectedPipe"
        class="flex-1 min-w-0 lg:min-w-[280px] min-h-0 border rounded-lg flex flex-col overflow-hidden surface-card shadow-xs"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <div
          class="px-5 py-3.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center gap-2 min-w-0">
            <button
              @click="selectedPipeId = null"
              type="button"
              class="lg:hidden px-2 py-1 rounded border text-xs cursor-pointer"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              ← Kembali
            </button>
            <h3 class="text-sm sm:text-base font-semibold truncate uppercase" :style="{ color: 'var(--color-text-primary)' }">
              {{ selectedPipe.name }} {{ selectedPipe.sku }}
            </h3>
          </div>
          <button
            @click="selectedPipeId = null"
            type="button"
            class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
            :style="{ color: 'var(--color-text-tertiary)' }"
          >
            ✕
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <!-- 4 ACTION BUTTONS -->
          <PipeActionButtons @action="openActionModal" />

          <!-- DETAIL FIELDS -->
          <div class="space-y-4 text-xs sm:text-sm">
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
              <div class="font-medium uppercase" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.name }} {{ selectedPipe.sku }}
              </div>
            </div>
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedPipe.gudang || selectedGd.gudangLetter }}</div>
            </div>
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedPipe.blok || 'A1' }}</div>
            </div>
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">SLOC</div>
              <div class="font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ selectedPipe.sloc || 'AAAA' }}</div>
            </div>
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal Masuk Tumpukan</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ formatShortDate(selectedPipe.tanggal_masuk_tumpukan) }}</div>
            </div>
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">TOTAL STOCK</div>
              <div class="font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.current_stock }} {{ selectedPipe.unit }} | {{ formatTonaseRaw(selectedPipe) }} KG
              </div>
            </div>
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">MAX STOCK</div>
              <div :style="{ color: 'var(--color-text-primary)' }">
                {{ effectiveMaxStockPc }} {{ selectedPipe.unit }} | {{ effectiveMaxStockKg }} KG
              </div>
            </div>
            <div>
              <div class="text-xs mb-1" :style="{ color: 'var(--color-text-tertiary)' }">KEKURANGAN STOCK</div>
              <div
                class="font-bold flex items-center gap-1.5"
                :style="{ color: stockGapPc > 0 ? '#E53935' : '#16a34a' }"
              >
                <span>{{ stockGapPc > 0 ? '⚠️' : '✓' }}</span>
                <span>{{ stockGapDisplay }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- DRAWERS: MUAT, PENERIMAAN, TRANSFER BLOK, HISTORY PIPA -->
    <PipeActionDrawers
      :active-modal="activeModal"
      :item="selectedPipe"
      :history="selectedPipeHistory"
      :default-gudang="selectedPipe?.gudang || selectedGd?.gudangLetter || 'A'"
      :default-blok="selectedPipe?.blok || 'A1'"
      @close="activeModal = null"
      @done="onDrawerDone"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import type { InventoryItem } from '~/types/inventory'
import { parseSikutaTimestamp, matchesSmartSearch, formatSikutaDateTime } from '~/utils/dateSort'

interface GdOption {
  code: string
  label: string
  gudangLetter: string
}

const gdOptions: GdOption[] = [
  { code: 'GD1', label: 'Cek GD1', gudangLetter: 'A' },
  { code: 'GD2', label: 'Cek GD2', gudangLetter: 'B' },
  { code: 'GD3', label: 'Cek GD3', gudangLetter: 'C' },
  { code: 'GD4', label: 'Cek GD4', gudangLetter: 'D' }
]

const { items, warehouses, categories, transactions, initStore, addItem, updateItem, addTransaction } = useWarehouse()
const { activeOperator } = useOperator()

const selectedGd = ref<GdOption | null>(null)
const selectedPipeId = ref<string | null>(null)
const searchQuery = ref('')
const stockStatusFilter = ref('ALL')
const selectedBlokFilter = ref('ALL')
const toastMessage = ref('')

const selectGd = (gd: GdOption) => {
  selectedGd.value = gd
  selectedPipeId.value = null
  searchQuery.value = ''
  selectedBlokFilter.value = 'ALL'
}

const backToGdSelector = () => {
  selectedGd.value = null
  selectedPipeId.value = null
}

const availableBloksInGd = computed(() => {
  if (!selectedGd.value) return []
  const letter = selectedGd.value.gudangLetter.toUpperCase()
  const set = new Set<string>()
  for (const item of items.value) {
    if ((item.gudang || 'A').toUpperCase() === letter && item.blok) {
      set.add(item.blok.toUpperCase())
    }
  }
  return Array.from(set).sort()
})

const filteredGdItems = computed(() => {
  if (!selectedGd.value) return []
  const letter = selectedGd.value.gudangLetter.toUpperCase()

  const list = items.value.filter(item => {
    const matchGd = (item.gudang || 'A').toUpperCase() === letter
    if (!matchGd) return false

    const stok = Number(item.current_stock || 0)
    if (stockStatusFilter.value === 'IN_STOCK' && stok <= 0) return false
    if (stockStatusFilter.value === 'EMPTY' && stok > 0) return false

    if (selectedBlokFilter.value !== 'ALL' && (item.blok || '').toUpperCase() !== selectedBlokFilter.value) {
      return false
    }

    return matchesSmartSearch(searchQuery.value, [
      item.sku,
      item.name,
      item.jenis_pipa,
      item.deskripsi,
      item.ukuran,
      item.kelas,
      `blok ${item.blok || ''}`,
      item.sloc,
      item.tanggal_masuk_tumpukan
    ])
  })

  return [...list].sort((a, b) => {
    const aHas = Number(a.current_stock || 0) > 0 ? 1 : 0
    const bHas = Number(b.current_stock || 0) > 0 ? 1 : 0
    if (bHas !== aHas) return bHas - aHas
    const tb = parseSikutaTimestamp(b.tanggal_masuk_tumpukan) || parseSikutaTimestamp(b.updated_at)
    const ta = parseSikutaTimestamp(a.tanggal_masuk_tumpukan) || parseSikutaTimestamp(a.updated_at)
    if (tb !== ta) return tb - ta
    return Number(b.current_stock || 0) - Number(a.current_stock || 0)
  })
})

const selectedPipe = computed(() => {
  if (!selectedPipeId.value) return null
  return items.value.find(i => i.id === selectedPipeId.value) || null
})

const formatNumber = (val: number) => new Intl.NumberFormat('en-US').format(val || 0)

const formatTonaseRaw = (item: InventoryItem) => {
  if (item.tonase_kg !== undefined && item.tonase_kg !== null) {
    return Number(item.tonase_kg).toFixed(2).replace(/\.00$/, '')
  }
  return (item.current_stock * 63.24).toFixed(2)
}

const formatTonase = (item: InventoryItem) => {
  const num = Number(formatTonaseRaw(item))
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num)
}

const formatBendel = (stock: number) => {
  const perBendel = 100
  const bndl = Math.floor((stock || 0) / perBendel)
  const sisa = (stock || 0) % perBendel
  if (sisa === 0) return `${bndl} bndl`
  return `${bndl} + ${sisa} pcs`
}

const formatShortDate = (dateStr?: string) => {
  return formatSikutaDateTime(dateStr, false)
}

const effectiveMaxStockPc = computed(() => {
  if (!selectedPipe.value) return 200
  const m = Number(selectedPipe.value.max_stock || 0)
  return m > 0 ? m : 200
})

const effectiveMaxStockKg = computed(() => {
  if (!selectedPipe.value) return 0
  const mKg = Number(selectedPipe.value.max_stock_kg || 0)
  if (mKg > 0) return Number(mKg.toFixed(1))
  const curPc = Number(selectedPipe.value.current_stock || 0)
  const curKg = Number(formatTonaseRaw(selectedPipe.value))
  if (curPc > 0 && curKg > 0) {
    return Number(((curKg / curPc) * effectiveMaxStockPc.value).toFixed(1))
  }
  return 0
})

const stockGapPc = computed(() => {
  if (!selectedPipe.value) return 0
  return Math.max(0, effectiveMaxStockPc.value - Number(selectedPipe.value.current_stock || 0))
})

const stockGapDisplay = computed(() => {
  if (!selectedPipe.value) return '0 PC | 0 KG'
  const diffPc = stockGapPc.value
  const diffKg = Math.max(0, effectiveMaxStockKg.value - Number(formatTonaseRaw(selectedPipe.value))).toFixed(2).replace(/\.00$/, '')
  return `${diffPc} ${selectedPipe.value.unit} | ${diffKg} KG`
})

const selectedPipeHistory = computed(() => {
  if (!selectedPipe.value) return []
  return transactions.value.filter(t =>
    t.items?.some(line => line.item_id === selectedPipe.value?.id) ||
    (t.notes && t.notes.includes(selectedPipe.value.sku))
  )
})

// RESIZER STATE
const splitContainerRef = ref<HTMLElement | null>(null)
const leftPaneWidth = ref(58)
const isResizing = ref(false)

const onPointerMove = (e: MouseEvent | TouchEvent) => {
  if (!isResizing.value || !splitContainerRef.value) return
  const rect = splitContainerRef.value.getBoundingClientRect()
  const clientX = 'touches' in e ? e.touches[0]?.clientX : e.clientX
  if (typeof clientX === 'number' && rect.width > 0) {
    const pct = ((clientX - rect.left) / rect.width) * 100
    leftPaneWidth.value = Math.min(75, Math.max(30, Math.round(pct * 10) / 10))
  }
}

const stopResize = () => {
  if (!isResizing.value) return
  isResizing.value = false
  window.removeEventListener('mousemove', onPointerMove)
  window.removeEventListener('mouseup', stopResize)
  window.removeEventListener('touchmove', onPointerMove)
  window.removeEventListener('touchend', stopResize)
}

const startResize = () => {
  isResizing.value = true
  window.addEventListener('mousemove', onPointerMove)
  window.addEventListener('mouseup', stopResize)
  window.addEventListener('touchmove', onPointerMove, { passive: true })
  window.addEventListener('touchend', stopResize)
}

const resetSplitWidth = () => {
  leftPaneWidth.value = 58
}

// ACTION MODALS
type ModalKind = 'MUAT' | 'PENERIMAAN' | 'PENERIMAAN_ITEM' | 'TRANSFER' | 'HISTORY' | null
const activeModal = ref<ModalKind>(null)

const showToast = (msg: string) => {
  toastMessage.value = msg
  setTimeout(() => {
    if (toastMessage.value === msg) toastMessage.value = ''
  }, 3500)
}

const openActionModal = (kind: ModalKind) => {
  activeModal.value = kind
}

const onDrawerDone = (payload: { message: string; createdId?: string }) => {
  if (payload.createdId) selectedPipeId.value = payload.createdId
  showToast(payload.message)
  activeModal.value = null
}

onMounted(() => {
  initStore()
})

onUnmounted(() => {
  stopResize()
})
</script>
