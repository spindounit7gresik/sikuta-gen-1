<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER (hidden on mobile when viewing pipe detail) -->
    <div
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :class="selectedPipe ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="hidden md:flex items-center gap-2 min-w-0">
        <h2 class="text-base font-normal truncate" :style="{ color: 'var(--color-text-primary)' }">
          List Pipa
        </h2>
        <span
          class="text-xs px-2 py-0.5 rounded-full font-normal flex-shrink-0"
          :style="{ backgroundColor: 'var(--color-badge-bg)', color: 'var(--color-badge-text)' }"
        >
          {{ filteredPipes.length }} jenis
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
            placeholder="Cari pipa, ukuran, kode, gudang, blok, SLOC..."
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

    <!-- FILTER CHIPS: JENIS PIPA + GUDANG + STATUS STOK (hidden on mobile when viewing pipe detail) -->
    <div
      class="px-4 sm:px-6 py-2.5 border-b flex-wrap items-center gap-2 flex-shrink-0"
      :class="selectedPipe ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="typeOpt in pipeTypeFilters"
          :key="typeOpt"
          type="button"
          @click="selectedType = typeOpt"
          class="px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedType === typeOpt
            ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ typeOpt }}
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
          {{ g === 'ALL' ? 'Semua GD' : `GD ${g}` }}
        </button>

        <button
          type="button"
          @click="onlyInStock = !onlyInStock"
          class="px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="onlyInStock
            ? { backgroundColor: '#15803d', borderColor: '#15803d', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ onlyInStock ? 'Stok > 0' : 'Semua Stok' }}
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

    <!-- MAIN CONTENT: GRID KARTU + SPLIT VIEW RESIZABLE -->
    <div
      ref="splitContainerRef"
      class="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden"
      :class="[
        { 'select-none': isResizing, 'gap-5': !selectedPipe },
        selectedPipe ? 'p-0 lg:p-6' : 'p-4 sm:p-6'
      ]"
    >
      <!-- LEFT: PIPE CARDS GRID -->
      <div
        class="overflow-y-auto min-h-0"
        :class="selectedPipe
          ? 'hidden lg:block lg:flex-shrink-0 pr-1'
          : 'flex-1'"
        :style="selectedPipe ? { width: `${leftPaneWidth}%` } : undefined"
      >
        <div
          v-if="filteredPipes.length === 0"
          class="border rounded-lg p-10 text-center surface-card"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <p class="text-sm font-medium" :style="{ color: 'var(--color-text-primary)' }">
            Tidak ada jenis pipa yang cocok dengan pencarian.
          </p>
        </div>

        <div
          v-else
          class="grid gap-3.5"
          :style="{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }"
        >
          <button
            v-for="pipe in filteredPipes"
            :key="pipe.id"
            type="button"
            @click="selectedPipeId = pipe.id"
            class="w-full text-left border rounded-2xl p-4 sm:p-5 transition-all duration-200 cursor-pointer surface-card hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] flex flex-col justify-between gap-3.5"
            :style="selectedPipe?.id === pipe.id
              ? {
                  borderColor: '#E53935',
                  backgroundColor: 'var(--color-surface-elevated)',
                  boxShadow: '0 0 0 2px rgba(229, 57, 53, 0.25)'
                }
              : {
                  borderColor: 'var(--color-border-primary)',
                  backgroundColor: 'var(--color-surface-elevated)'
                }"
          >
            <div>
              <div class="flex items-start justify-between gap-2">
                <div class="text-sm font-bold leading-snug uppercase break-words" :style="{ color: 'var(--color-text-primary)' }">
                  {{ pipe.name }}
                </div>
                <span
                  class="px-2 py-0.5 rounded-lg text-[10px] font-bold flex-shrink-0"
                  :style="{ backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)' }"
                >
                  GD {{ pipe.gudang || 'A' }} • {{ pipe.blok || 'A1' }}
                </span>
              </div>
              <div class="text-xs font-mono mt-1 uppercase break-all" :style="{ color: 'var(--color-text-tertiary)' }">
                {{ pipe.sku }}
              </div>
            </div>

            <div class="flex items-center justify-between pt-2.5 border-t text-xs tabular-nums" :style="{ borderColor: 'var(--color-border-secondary)' }">
              <span class="font-bold" :style="{ color: 'var(--color-text-primary)' }">
                {{ pipe.current_stock }} {{ pipe.unit }}
              </span>
              <span class="font-medium" :style="{ color: 'var(--color-text-secondary)' }">
                {{ formatTonase(pipe) }} KG
              </span>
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

      <!-- RIGHT: DETAIL PANEL -->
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
              <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedPipe.gudang || 'A' }}</div>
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
                {{ selectedPipe.current_stock }} {{ selectedPipe.unit }} | {{ formatTonase(selectedPipe) }} KG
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
      :default-gudang="selectedPipe?.gudang || 'A'"
      :default-blok="selectedPipe?.blok || 'A1'"
      @close="activeModal = null"
      @done="onDrawerDone"
    />

    <!-- MOBILE RED FAB (PENERIMAAN) -->
    <button
      v-if="!selectedPipe"
      @click="openActionModal('PENERIMAAN')"
      type="button"
      class="md:hidden fixed right-4 bottom-20 z-20 w-13 h-13 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      style="background-color: #E53935;"
      aria-label="Tambah Penerimaan"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import type { InventoryItem } from '~/types/inventory'
import { parseSikutaTimestamp, matchesSmartSearch, formatSikutaDateTime } from '~/utils/dateSort'

const { items, warehouses, categories, transactions, initStore, addItem, updateItem, addTransaction } = useWarehouse()
const { activeOperator } = useOperator()

const searchQuery = ref('')
const selectedType = ref('Semua')
const selectedGudang = ref('ALL')
const onlyInStock = ref(false)
const selectedPipeId = ref<string | null>(null)
const toastMessage = ref('')

const pipeTypeFilters = ['Semua', 'PIPA HITAM', 'PIPA GALVA', 'PIPA SPIRAL', 'TIANG LISTRIK']

const filteredPipes = computed(() => {
  const list = items.value.filter(p => {
    if (onlyInStock.value && Number(p.current_stock || 0) <= 0) return false

    if (selectedGudang.value !== 'ALL' && (p.gudang || 'A').toUpperCase() !== selectedGudang.value) {
      return false
    }

    const matchType =
      selectedType.value === 'Semua' ||
      (p.jenis_pipa && p.jenis_pipa.toUpperCase().includes(selectedType.value)) ||
      p.name.toUpperCase().includes(selectedType.value)

    if (!matchType) return false

    return matchesSmartSearch(searchQuery.value, [
      p.sku,
      p.name,
      p.jenis_pipa,
      p.deskripsi,
      p.ukuran,
      p.kelas,
      `gudang ${p.gudang || 'A'}`,
      `blok ${p.blok || 'A1'}`,
      p.sloc,
      p.tanggal_masuk_tumpukan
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

const formatTonase = (item: InventoryItem) => {
  if (item.tonase_kg !== undefined && item.tonase_kg !== null) {
    return Number(item.tonase_kg).toFixed(2).replace(/\.00$/, '')
  }
  return (item.current_stock * 63.24).toFixed(2)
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
  const curKg = Number(formatTonase(selectedPipe.value))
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
  const diffKg = Math.max(0, effectiveMaxStockKg.value - Number(formatTonase(selectedPipe.value))).toFixed(1)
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
    leftPaneWidth.value = Math.min(75, Math.max(25, Math.round(pct * 10) / 10))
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
