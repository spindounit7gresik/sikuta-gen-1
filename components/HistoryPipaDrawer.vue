<template>
  <div
    class="fixed inset-0 z-50 flex justify-end backdrop-blur-xs"
    :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
    @click.self="$emit('close')"
  >
    <div
      class="w-full max-w-2xl h-full border-l flex flex-col shadow-2xl overflow-hidden"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
    >
      <!-- HEADER -->
      <div
        class="px-5 py-3.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <button
            @click="$emit('close')"
            type="button"
            class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            ✕
          </button>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                History Pipa
              </h3>
              <span
                class="text-[11px] font-mono px-2 py-0.5 rounded-full"
                :style="{ backgroundColor: 'var(--color-badge-bg)', color: 'var(--color-badge-text)' }"
              >
                {{ displayedHistory.length }} transaksi
              </span>
            </div>
            <p class="text-[11px] font-mono truncate uppercase mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ item.name }} {{ item.sku }} (Gudang {{ item.gudang || 'A' }} Blok {{ item.blok || 'A1' }})
            </p>
          </div>
        </div>

        <button type="button" @click="$emit('close')" class="btn-appsheet-cancel flex-shrink-0">Tutup</button>
      </div>

      <!-- QUICK SEARCH INSIDE DRAWER -->
      <div
        class="px-5 py-2.5 border-b flex items-center gap-2 flex-shrink-0"
        :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
      >
        <div class="relative flex-1">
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
            v-model="drawerSearch"
            type="text"
            placeholder="Cari keterangan, PT, dokumen, petugas, tanggal..."
            class="w-full pl-8 pr-7 py-1.5 border rounded-full text-xs outline-none"
            :style="{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-primary)',
              color: 'var(--color-text-primary)'
            }"
          />
          <button
            v-if="drawerSearch"
            type="button"
            @click="drawerSearch = ''"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs cursor-pointer"
            :style="{ color: 'var(--color-text-tertiary)' }"
          >
            ✕
          </button>
        </div>

        <span
          v-if="isLoadingFull"
          class="text-[11px] flex items-center gap-1.5 flex-shrink-0"
          :style="{ color: 'var(--color-text-tertiary)' }"
        >
          <span class="w-3 h-3 rounded-full border-2 border-red-500 border-t-transparent animate-spin"></span>
          Memuat lengkap...
        </span>
      </div>

      <!-- LIST RIWAYAT -->
      <div class="flex-1 overflow-y-auto p-5 space-y-3 text-xs">
        <div
          v-if="isLoadingFull && displayedHistory.length === 0"
          class="border rounded-lg p-10 text-center space-y-2"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
        >
          <div class="w-5 h-5 mx-auto rounded-full border-2 border-red-500 border-t-transparent animate-spin"></div>
          <div>Mengambil seluruh riwayat transaksi dari database...</div>
        </div>

        <div
          v-else-if="displayedHistory.length === 0"
          class="border rounded-lg p-10 text-center"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
        >
          Belum ada riwayat transaksi untuk material ini.
        </div>

        <div
          v-for="trx in displayedHistory"
          :key="trx.id"
          class="p-4 rounded-xl border space-y-2"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono font-semibold" :style="{ color: 'var(--color-text-primary)' }">
              {{ trx.reference_number && trx.reference_number !== '-' ? trx.reference_number : (trx.transaction_number || trx.id) }}
            </span>
            <StockDeltaBadge
              :type="trx.transaction_type"
              :value="getQty(trx)"
              :unit="item.unit"
            />
          </div>

          <div class="text-xs font-medium" :style="{ color: 'var(--color-text-primary)' }">
            {{ trx.notes || '-' }}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px]" :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }">
            <span>Petugas: {{ trx.created_by || '-' }}</span>
            <span class="font-mono">{{ formatDate(trx.transaction_date || trx.created_at) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { InventoryItem, StockTransaction } from '~/types/inventory'
import { parseSikutaTimestamp, formatSikutaDateTime, matchesSmartSearch } from '~/utils/dateSort'

const props = defineProps<{
  item: InventoryItem
  history: StockTransaction[]
}>()

defineEmits<{
  (e: 'close'): void
}>()

const fullHistory = ref<StockTransaction[]>([])
const isLoadingFull = ref(false)
const drawerSearch = ref('')

const fetchCompletePipeHistory = async () => {
  if (!props.item?.sku) return
  isLoadingFull.value = true
  try {
    const res = await $fetch<{ transactions: StockTransaction[] }>('/api/transactions/by-item', {
      query: {
        sku: props.item.sku,
        gudang: props.item.gudang || '',
        blok: props.item.blok || ''
      }
    })
    if (Array.isArray(res?.transactions)) {
      fullHistory.value = res.transactions
    }
  } catch {
    // Fallback to prop history if offline
  } finally {
    isLoadingFull.value = false
  }
}

watch(
  () => [props.item?.sku, props.item?.gudang, props.item?.blok],
  () => {
    fullHistory.value = []
    fetchCompletePipeHistory()
  }
)

onMounted(() => {
  fetchCompletePipeHistory()
})

const mergedHistory = computed(() => {
  const byId = new Map<string, StockTransaction>()
  for (const t of props.history || []) {
    byId.set(t.id, t)
  }
  for (const t of fullHistory.value) {
    byId.set(t.id, t)
  }
  return Array.from(byId.values()).sort((a, b) => {
    const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
    const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
    return tb - ta
  })
})

const displayedHistory = computed(() => {
  return mergedHistory.value.filter(t =>
    matchesSmartSearch(drawerSearch.value, [
      t.reference_number,
      t.transaction_number,
      t.notes,
      t.created_by,
      t.transaction_date,
      t.created_at
    ])
  )
})

const getQty = (trx: StockTransaction) => {
  return trx.items?.reduce((sum, l) => sum + Number(l.quantity || 0), 0) || 0
}

const formatDate = (val?: string) => {
  return formatSikutaDateTime(val, true)
}
</script>
