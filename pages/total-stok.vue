<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER (hidden on mobile when viewing detail) -->
    <div
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :class="selectedItem ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="hidden md:flex items-center gap-2.5">
        <h2 class="text-base font-bold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
          Total Stok
        </h2>
        <span
          class="text-xs px-2.5 py-0.5 rounded-full font-semibold"
          style="background-color: rgba(229, 57, 53, 0.1); color: #dc2626;"
        >
          {{ groupedMaterials.length }} material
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
            placeholder="Cari material, gudang, blok, SLOC..."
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
          @click="exportTotalStokCsv"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer hover:border-emerald-500/60 flex-shrink-0"
          :style="{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-primary)'
          }"
          title="Download rekap total stok ke Excel (CSV)"
        >
          <svg class="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span class="hidden sm:inline">Export Excel</span>
        </button>

        <!-- TOGGLE FILTER BUTTON -->
        <button
          type="button"
          @click="showFilters = !showFilters"
          class="relative w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors hover:border-red-400 flex-shrink-0"
          :style="showFilters || hasActiveFilters
            ? { backgroundColor: 'var(--color-accent-light)', borderColor: '#E53935', color: '#E53935' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
          :title="showFilters ? 'Sembunyikan Filter' : 'Tampilkan Filter'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span v-if="hasActiveFilters" class="w-2 h-2 rounded-full bg-red-600 absolute -top-0.5 -right-0.5" />
        </button>

        <button
          v-if="!isGuest"
          @click="openActionModal('PENERIMAAN')"
          type="button"
          class="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 rounded font-medium text-xs text-white transition-all shadow-xs cursor-pointer hover:opacity-90 flex-shrink-0"
          :style="{ backgroundColor: '#E53935' }"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>Penerimaan</span>
        </button>
      </div>
    </div>

    <!-- FILTER CHIPS: GUDANG + STATUS STOK (toggleable via funnel icon) -->
    <div
      v-if="showFilters"
      class="px-4 sm:px-6 py-2.5 border-b flex-wrap items-center gap-2 flex-shrink-0"
      :class="selectedItem ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="g in ['ALL', 'A', 'B', 'C', 'D']"
          :key="g"
          type="button"
          @click="selectedGudang = g"
          class="px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedGudang === g
            ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ g === 'ALL' ? 'Semua Gudang' : `GD ${g}` }}
        </button>
      </div>

      <div class="h-4 w-px hidden sm:block" :style="{ backgroundColor: 'var(--color-border-primary)' }" />

      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="st in [{ v: 'ALL', l: 'Semua Stok' }, { v: 'IN_STOCK', l: 'Ada Stok (> 0)' }, { v: 'EMPTY', l: 'Kosong / Minus (≤ 0)' }]"
          :key="st.v"
          type="button"
          @click="stockStatusFilter = st.v"
          class="px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="stockStatusFilter === st.v
            ? { backgroundColor: '#15803d', borderColor: '#15803d', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ st.l }}
        </button>
      </div>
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

    <!-- MAIN CONTENT: GROUPED TABLE (GAMBAR 1) + SPLIT VIEW DETAIL (GAMBAR 2) -->
    <div
      ref="splitContainerRef"
      class="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden"
      :class="[
        { 'select-none': isResizing, 'gap-5': !selectedItem },
        selectedItem ? 'p-0 lg:p-6' : 'p-4 sm:p-6'
      ]"
    >
      <!-- LEFT: GROUPED LIST -->
      <div
        class="overflow-y-auto min-h-0"
        :class="selectedItem
          ? 'hidden lg:block lg:flex-shrink-0 pr-1'
          : 'flex-1'"
        :style="selectedItem ? { width: `${leftPaneWidth}%` } : undefined"
      >
        <div class="border rounded-2xl overflow-hidden surface-card">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs whitespace-nowrap">
              <thead class="sticky top-0 z-10">
                <tr
                  class="border-b font-semibold"
                  :style="{ backgroundColor: 'var(--color-table-header-bg)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                >
                  <th class="py-3 px-4 w-24">Gudang</th>
                  <th class="py-3 px-4 w-24">Blok</th>
                  <th class="py-3 px-4 w-28">Total Stok</th>
                  <th class="py-3 px-4">SLOC SAP</th>
                  <th class="py-3 px-4 text-right w-10"></th>
                </tr>
              </thead>
              <tbody :style="{ color: 'var(--color-text-secondary)' }">
                <template v-for="group in groupedMaterials" :key="group.key">
                  <!-- GROUP HEADER ROW -->
                  <tr
                    class="border-b"
                    :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
                  >
                    <td colspan="5" class="py-2.5 px-4">
                      <div class="flex items-center gap-2.5 flex-wrap">
                        <span class="w-2 h-2 rounded-full flex-shrink-0" style="background-color: #E53935;"></span>
                        <span class="font-bold uppercase text-xs tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
                          {{ group.label }}
                        </span>
                        <span
                          class="px-2 py-0.5 rounded-md text-[11px] font-extrabold font-mono tabular-nums flex-shrink-0"
                          :style="group.totalStock > 0
                            ? { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)' }
                            : group.totalStock < 0
                              ? { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)' }
                              : { backgroundColor: 'var(--color-badge-bg)', color: 'var(--color-badge-text)' }"
                        >
                          {{ formatNumber(group.totalStock) }} PC
                        </span>
                      </div>
                    </td>
                  </tr>

                  <!-- LOCATION ROWS UNDER GROUP -->
                  <tr
                    v-for="row in group.rows"
                    :key="row.id"
                    @click="selectedItemId = row.id"
                    class="transition-colors border-b cursor-pointer"
                    :style="selectedItem?.id === row.id
                      ? { backgroundColor: 'rgba(229, 57, 53, 0.12)', borderColor: 'var(--color-table-divider)' }
                      : { borderColor: 'var(--color-table-divider)' }"
                    @mouseenter="selectedItem?.id !== row.id ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-table-row-hover)') : null"
                    @mouseleave="selectedItem?.id !== row.id ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'transparent') : null"
                  >
                    <td class="py-2.5 px-4">
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold"
                        style="background-color: rgba(229, 57, 53, 0.10); color: #dc2626;"
                      >
                        GD {{ row.gudang || 'A' }}
                      </span>
                    </td>
                    <td class="py-2.5 px-4 font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                      {{ row.blok || 'A1' }}
                    </td>
                    <td class="py-2.5 px-4 font-medium" :style="{ color: 'var(--color-text-primary)' }">
                      {{ formatNumber(row.current_stock) }}
                    </td>
                    <td class="py-2.5 px-4 font-mono" :style="{ color: 'var(--color-text-secondary)' }">
                      {{ row.sloc || 'AAAA' }}
                    </td>
                    <td class="py-2.5 px-4 text-right" :style="{ color: 'var(--color-text-tertiary)' }">
                      &gt;
                    </td>
                  </tr>
                </template>

                <tr v-if="groupedMaterials.length === 0">
                  <td colspan="5" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Tidak ada data stok yang cocok dengan pencarian.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- VERTICAL RESIZER -->
      <div
        v-if="selectedItem"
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

      <!-- RIGHT: DETAIL PANEL (GAMBAR 2) -->
      <div
        v-if="selectedItem"
        class="flex-1 min-w-0 lg:min-w-[280px] min-h-0 border rounded-lg flex flex-col overflow-hidden surface-card shadow-xs"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <div
          class="px-5 py-3.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center gap-2 min-w-0">
            <button
              @click="selectedItemId = null"
              type="button"
              class="lg:hidden px-2 py-1 rounded border text-xs cursor-pointer"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              ← Kembali
            </button>
            <h3 class="text-sm sm:text-base font-semibold truncate uppercase" :style="{ color: 'var(--color-text-primary)' }">
              {{ selectedItem.name }} {{ selectedItem.sku }}
            </h3>
            <button
              type="button"
              @click="copyMaterialCode(selectedItem.sku)"
              class="px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer hover:opacity-80 flex-shrink-0"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
              title="Salin kode material"
            >
              Salin
            </button>
          </div>
          <button
            @click="selectedItemId = null"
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

          <!-- DETAIL FIELDS (MATCHING GAMBAR 2) -->
          <div class="space-y-4 text-xs sm:text-sm">
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
              <div class="font-medium uppercase" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedItem.name }} {{ selectedItem.sku }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedItem.gudang || 'A' }}</div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedItem.blok || 'A1' }}</div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Total Stok</div>
              <div class="font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ formatNumber(selectedItem.current_stock) }}</div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal Masuk Tumpukan</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ formatShortDate(selectedItem.tanggal_masuk_tumpukan) }}</div>
            </div>

            <div>
              <div class="text-xs mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Status FIFO</div>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-mono font-semibold bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                <span class="w-3.5 h-3.5 rounded-full bg-emerald-500/20 inline-flex items-center justify-center">
                  <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
                  </svg>
                </span>
                <span>IN</span>
              </span>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Hari Penyimpanan</div>
              <div :style="{ color: 'var(--color-text-primary)' }">{{ computeStorageDays(selectedItem.tanggal_masuk_tumpukan) }}</div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Gudangblok</div>
              <div :style="{ color: 'var(--color-text-primary)' }">
                Gudang {{ selectedItem.gudang || 'A' }} Blok {{ selectedItem.blok || 'A1' }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">_ComputedKey</div>
              <div class="font-mono text-xs" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedItem.sku }}: {{ selectedItem.gudang || 'A' }}: {{ selectedItem.blok || 'A1' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- DRAWERS: MUAT, PENERIMAAN, TRANSFER BLOK, HISTORY PIPA -->
    <PipeActionDrawers
      :active-modal="activeModal"
      :item="selectedItem"
      :history="selectedItemHistory"
      :default-gudang="selectedItem?.gudang || 'A'"
      :default-blok="selectedItem?.blok || 'A1'"
      @close="activeModal = null"
      @done="onDrawerDone"
    />

    <!-- MOBILE FLOATING ACTION BUTTONS (ABOVE IPHONE SAFE-AREA NAVBAR) -->
    <div
      v-if="!selectedItem"
      class="md:hidden fixed right-4 z-20 flex flex-col gap-2.5"
      style="bottom: calc(5.25rem + env(safe-area-inset-bottom, 0px));"
    >
      <NuxtLink
        to="/inventaris-pergudang"
        class="w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
        aria-label="Inventaris Pergudang"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z" />
        </svg>
      </NuxtLink>

      <button
        v-if="!isGuest"
        @click="openActionModal('PENERIMAAN')"
        type="button"
        class="w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
        style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
        aria-label="Tambah Penerimaan"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import { useToast } from '~/composables/useToast'
import type { InventoryItem } from '~/types/inventory'
import { parseSikutaTimestamp, matchesSmartSearch, formatSikutaDateTime } from '~/utils/dateSort'
import { downloadCsv, formatExportDateStamp } from '~/utils/exportCsv'

const { items, warehouses, categories, transactions, initStore, addItem, updateItem, addTransaction } = useWarehouse()
const { activeOperator, isGuest } = useOperator()
const { showSuccess, showError } = useToast()

const searchQuery = ref('')
const showFilters = ref(false)
const selectedGudang = ref('ALL')
const stockStatusFilter = ref('ALL')
const hasActiveFilters = computed(() =>
  selectedGudang.value !== 'ALL' || stockStatusFilter.value !== 'ALL'
)
const selectedItemId = ref<string | null>(null)
const toastMessage = ref('')

const groupedMaterials = computed(() => {
  const filtered = items.value.filter(i => {
    if (selectedGudang.value !== 'ALL' && (i.gudang || 'A').toUpperCase() !== selectedGudang.value) {
      return false
    }
    const stok = Number(i.current_stock || 0)
    if (stockStatusFilter.value === 'IN_STOCK' && stok <= 0) return false
    if (stockStatusFilter.value === 'EMPTY' && stok > 0) return false

    return matchesSmartSearch(searchQuery.value, [
      i.sku,
      i.name,
      i.jenis_pipa,
      i.deskripsi,
      i.ukuran,
      i.kelas,
      `gudang ${i.gudang || ''}`,
      `blok ${i.blok || ''}`,
      i.sloc
    ])
  })

  // Sort rows: stock > 0 first, then newest date first
  const sorted = [...filtered].sort((a, b) => {
    const aHas = Number(a.current_stock || 0) > 0 ? 1 : 0
    const bHas = Number(b.current_stock || 0) > 0 ? 1 : 0
    if (bHas !== aHas) return bHas - aHas
    const tb = parseSikutaTimestamp(b.tanggal_masuk_tumpukan) || parseSikutaTimestamp(b.updated_at)
    const ta = parseSikutaTimestamp(a.tanggal_masuk_tumpukan) || parseSikutaTimestamp(a.updated_at)
    if (tb !== ta) return tb - ta
    return Number(b.current_stock || 0) - Number(a.current_stock || 0)
  })

  const map = new Map<string, { key: string; label: string; totalStock: number; latestTs: number; rows: InventoryItem[] }>()
  for (const item of sorted) {
    const key = item.sku
    const ts = parseSikutaTimestamp(item.tanggal_masuk_tumpukan) || parseSikutaTimestamp(item.updated_at)
    const existing = map.get(key)
    if (existing) {
      existing.totalStock += Number(item.current_stock || 0)
      existing.latestTs = Math.max(existing.latestTs, ts)
      existing.rows.push(item)
    } else {
      map.set(key, {
        key,
        label: `${item.name} ${item.sku}`,
        totalStock: Number(item.current_stock || 0),
        latestTs: ts,
        rows: [item]
      })
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    const aHas = a.totalStock > 0 ? 1 : 0
    const bHas = b.totalStock > 0 ? 1 : 0
    if (bHas !== aHas) return bHas - aHas
    if (b.latestTs !== a.latestTs) return b.latestTs - a.latestTs
    return b.totalStock - a.totalStock
  })
})

const selectedItem = computed(() => {
  if (!selectedItemId.value) return null
  return items.value.find(i => i.id === selectedItemId.value) || null
})

const formatNumber = (val: number) => new Intl.NumberFormat('en-US').format(val || 0)

const formatShortDate = (dateStr?: string) => {
  return formatSikutaDateTime(dateStr, false)
}

const computeStorageDays = (dateStr?: string) => {
  if (!dateStr) return 0
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return 0
  const diffMs = Date.now() - d.getTime()
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
}

const selectedItemHistory = computed(() => {
  if (!selectedItem.value) return []
  return transactions.value.filter(t =>
    t.items?.some(line => line.item_id === selectedItem.value?.id) ||
    (t.notes && t.notes.includes(selectedItem.value.sku))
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
  if (isGuest.value && kind !== 'HISTORY') return
  activeModal.value = kind
}

const onDrawerDone = (payload: { message: string; createdId?: string }) => {
  if (payload.createdId) selectedItemId.value = payload.createdId
  showToast(payload.message)
  activeModal.value = null
}

const copyMaterialCode = async (sku: string) => {
  if (!import.meta.client || !sku) return
  try {
    await navigator.clipboard.writeText(sku)
    showSuccess(`Kode material "${sku}" disalin!`)
  } catch {
    showError('Gagal menyalin kode material')
  }
}

const exportTotalStokCsv = () => {
  const rows = groupedMaterials.value.flatMap(g =>
    g.items.map(i => [
      i.sku,
      i.name,
      i.gudang || '-',
      i.blok || '-',
      i.sloc || '-',
      i.current_stock || 0,
      i.unit || 'PC',
      i.tanggal_masuk_tumpukan || '-'
    ])
  )
  if (rows.length === 0) {
    showError('Tidak ada data stok untuk di-export.')
    return
  }
  const headers = ['Kode Material', 'Nama Pipa', 'Gudang', 'Blok', 'SLOC SAP', 'Total Stok', 'Satuan', 'Tanggal Masuk']
  downloadCsv(`SIKUTA-Total-Stok-${formatExportDateStamp()}.csv`, headers, rows)
  showSuccess(`${rows.length} baris Total Stok berhasil di-export ke CSV/Excel!`)
}

onMounted(() => {
  initStore()
})

onUnmounted(() => {
  stopResize()
})
</script>
