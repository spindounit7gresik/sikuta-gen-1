<template>
  <div class="fixed inset-0 z-50 flex justify-end backdrop-blur-xs" :style="{ backgroundColor: 'var(--color-surface-overlay)' }">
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
            <h3 class="text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
              History Pipa
            </h3>
            <p class="text-[11px] truncate uppercase" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ item.name }} {{ item.sku }} (Gudang {{ item.gudang || 'A' }} Blok {{ item.blok || 'A1' }})
            </p>
          </div>
        </div>

        <button type="button" @click="$emit('close')" class="btn-appsheet-cancel flex-shrink-0">Tutup</button>
      </div>

      <!-- LIST RIWAYAT -->
      <div class="flex-1 overflow-y-auto p-5 space-y-3 text-xs">
        <div
          v-if="history.length === 0"
          class="border rounded-lg p-10 text-center"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
        >
          Belum ada riwayat transaksi untuk material ini.
        </div>

        <div
          v-for="trx in history"
          :key="trx.id"
          class="p-4 rounded-lg border space-y-2"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono font-semibold" :style="{ color: 'var(--color-text-primary)' }">
              {{ trx.reference_number || trx.transaction_number }}
            </span>
            <span
              class="font-bold text-xs px-2 py-0.5 rounded"
              :style="trx.transaction_type === 'IN'
                ? { backgroundColor: '#dcfce7', color: '#15803d' }
                : trx.transaction_type === 'OUT'
                  ? { backgroundColor: '#fee2e2', color: '#b91c1c' }
                  : { backgroundColor: '#dbeafe', color: '#1d4ed8' }"
            >
              {{ trx.transaction_type === 'IN' ? '⬆ +' : trx.transaction_type === 'OUT' ? '⬇ -' : '⇄ ' }}{{ getQty(trx) }} {{ item.unit }}
            </span>
          </div>

          <div class="text-xs" :style="{ color: 'var(--color-text-primary)' }">
            {{ trx.notes || '-' }}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px]" :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }">
            <span>Petugas: {{ trx.created_by || '-' }}</span>
            <span>{{ formatDate(trx.created_at || trx.transaction_date) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { InventoryItem, StockTransaction } from '~/types/inventory'

defineProps<{
  item: InventoryItem
  history: StockTransaction[]
}>()

defineEmits<{
  (e: 'close'): void
}>()

const getQty = (trx: StockTransaction) => {
  return trx.items?.reduce((sum, l) => sum + Number(l.quantity || 0), 0) || 0
}

const formatDate = (val?: string) => {
  if (!val) return '-'
  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}
</script>
