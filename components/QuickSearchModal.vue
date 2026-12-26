<template>
  <transition
    enter-active-class="transition duration-150 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-120 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="open"
      class="fixed inset-0 z-[9990] flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 backdrop-blur-xs"
      :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
      @click.self="$emit('close')"
    >
      <div
        class="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <!-- SEARCH INPUT BAR -->
        <div class="px-4 py-3.5 border-b flex items-center gap-3" :style="{ borderColor: 'var(--color-border-primary)' }">
          <svg
            class="w-5 h-5 flex-shrink-0"
            :style="{ color: 'var(--color-accent)' }"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            placeholder="Cari cepat pipa, kode material, SLOC, PT/customer, gudang, blok..."
            class="flex-1 bg-transparent text-sm outline-none"
            :style="{ color: 'var(--color-text-primary)' }"
            @keydown.esc="$emit('close')"
          />
          <button
            v-if="query"
            type="button"
            @click="query = ''"
            class="text-xs px-2 py-0.5 rounded-md cursor-pointer"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)' }"
          >
            Hapus
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="text-xs px-2 py-1 rounded-md border font-mono cursor-pointer"
            :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
          >
            ESC
          </button>
        </div>

        <!-- RESULTS BODY -->
        <div class="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          <!-- QUICK SHORTCUTS WHEN EMPTY -->
          <div v-if="!query.trim()" class="space-y-3">
            <div class="text-[11px] font-semibold uppercase tracking-wider px-1" :style="{ color: 'var(--color-text-tertiary)' }">
              Pintasan Cepat
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                v-for="sc in shortcuts"
                :key="sc.label"
                type="button"
                @click="runShortcut(sc)"
                class="p-3 rounded-xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer flex items-center gap-2.5"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold" :style="sc.badgeStyle">
                  {{ sc.short }}
                </span>
                <div class="min-w-0">
                  <div class="text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">{{ sc.label }}</div>
                  <div class="text-[10px] truncate" :style="{ color: 'var(--color-text-tertiary)' }">{{ sc.sub }}</div>
                </div>
              </button>
            </div>
          </div>

          <!-- MATCHING STOCK ITEMS -->
          <div v-if="matchedItems.length > 0" class="space-y-1.5">
            <div class="flex items-center justify-between px-1">
              <span class="text-[11px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                Stok Pipa &amp; Lokasi ({{ matchedItems.length }})
              </span>
              <button
                type="button"
                @click="goTo('/total-stok')"
                class="text-[11px] font-medium hover:underline cursor-pointer"
                style="color: #E53935;"
              >
                Lihat semua →
              </button>
            </div>

            <div class="space-y-1">
              <div
                v-for="item in matchedItems"
                :key="item.id"
                @click="openStockItem(item)"
                class="p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                      {{ item.sku }}
                    </span>
                    <span
                      class="text-[10px] font-mono px-1.5 py-0.5 rounded border flex-shrink-0"
                      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                    >
                      GD {{ item.gudang || '-' }} • {{ item.blok || '-' }}
                    </span>
                    <span
                      v-if="item.sloc"
                      class="text-[10px] font-mono hidden sm:inline"
                      :style="{ color: 'var(--color-text-tertiary)' }"
                    >
                      {{ item.sloc }}
                    </span>
                  </div>
                  <div class="text-[11px] truncate mt-0.5" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ item.name }}
                  </div>
                </div>

                <div class="flex items-center gap-2 flex-shrink-0">
                  <div class="text-right">
                    <div class="text-xs font-mono font-bold tabular-nums" :style="{ color: item.current_stock > 0 ? '#16a34a' : 'var(--color-text-tertiary)' }">
                      {{ new Intl.NumberFormat('en-US').format(item.current_stock || 0) }}
                    </div>
                    <div class="text-[10px]" :style="{ color: 'var(--color-text-tertiary)' }">{{ item.unit || 'PC' }}</div>
                  </div>
                  <button
                    type="button"
                    @click.stop="copyText(item.sku, 'Kode material')"
                    class="p-1.5 rounded-lg border cursor-pointer hover:opacity-80"
                    :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                    title="Salin kode material"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- MATCHING TRANSACTIONS -->
          <div v-if="matchedTransactions.length > 0" class="space-y-1.5">
            <div class="flex items-center justify-between px-1">
              <span class="text-[11px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                History Transaksi ({{ matchedTransactions.length }})
              </span>
              <button
                type="button"
                @click="goTo('/history-stok')"
                class="text-[11px] font-medium hover:underline cursor-pointer"
                style="color: #E53935;"
              >
                Buka History →
              </button>
            </div>

            <div class="space-y-1">
              <div
                v-for="trx in matchedTransactions"
                :key="trx.id"
                @click="goTo('/history-stok')"
                class="p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                      {{ trx.kode_material || trx.transaction_number }}
                    </span>
                    <span class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                      GD {{ trx.gudang || '-' }} {{ trx.blok || '' }}
                    </span>
                  </div>
                  <div class="text-[11px] truncate mt-0.5" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ trx.notes || '-' }} • {{ formatSikutaDateTime(trx.created_at || trx.transaction_date, true) }}
                  </div>
                </div>

                <StockDeltaBadge
                  :type="trx.transaction_type"
                  :value="trx.items?.reduce((s, l) => s + Number(l.quantity || 0), 0) || 0"
                  class="flex-shrink-0"
                />
              </div>
            </div>
          </div>

          <!-- EMPTY SEARCH RESULT -->
          <div
            v-if="query.trim() && matchedItems.length === 0 && matchedTransactions.length === 0"
            class="py-10 text-center space-y-1"
          >
            <p class="text-sm font-semibold" :style="{ color: 'var(--color-text-primary)' }">
              Tidak ada data yang cocok untuk "{{ query }}"
            </p>
            <p class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
              Coba kata kunci lain seperti kode material, nama PT, SLOC, atau blok (mis. A K2).
            </p>
          </div>
        </div>

        <!-- FOOTER HINT -->
        <div
          class="px-4 py-2 border-t flex items-center justify-between text-[11px]"
          :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }"
        >
          <span>Tip: Gunakan beberapa kata sekaligus, misal <span class="font-mono">A K2</span> atau <span class="font-mono">SCH40</span></span>
          <span class="hidden sm:inline font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useWarehouse } from '~/composables/useWarehouse'
import { useToast } from '~/composables/useToast'
import { matchesSmartSearch, parseSikutaTimestamp, formatSikutaDateTime } from '~/utils/dateSort'
import type { InventoryItem } from '~/types/inventory'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const router = useRouter()
const { items, transactions } = useWarehouse()
const toast = useToast()
const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    query.value = ''
    await nextTick()
    inputRef.value?.focus()
  }
})

const shortcuts = [
  { label: 'Inventaris Gudang', sub: 'Pilih Gudang & Blok', short: 'IG', route: '/', badgeStyle: { backgroundColor: 'rgba(229,57,53,0.14)', color: '#E53935' } },
  { label: 'History Stok', sub: 'Log Masuk & Muat', short: 'HS', route: '/history-stok', badgeStyle: { backgroundColor: 'rgba(16,185,129,0.14)', color: '#10b981' } },
  { label: 'Total Stok', sub: 'Rekap per Material', short: 'TS', route: '/total-stok', badgeStyle: { backgroundColor: 'rgba(59,130,246,0.14)', color: '#3b82f6' } },
  { label: 'Stock Opname', sub: 'Cek & Input Opname', short: 'SO', route: '/stock-opname', badgeStyle: { backgroundColor: 'rgba(245,158,11,0.14)', color: '#f59e0b' } },
  { label: 'Kartu Stok Drive', sub: 'Folder Google Drive', short: 'DR', url: 'https://drive.google.com/drive/folders/1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e', badgeStyle: { backgroundColor: 'rgba(139,92,246,0.14)', color: '#8b5cf6' } },
  { label: 'Data Master Sheets', sub: 'Google Spreadsheet', short: 'GS', url: 'https://docs.google.com/spreadsheets/d/1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8/edit?gid=1435857518#gid=1435857518', badgeStyle: { backgroundColor: 'rgba(20,184,166,0.14)', color: '#14b8a6' } }
]

const matchedItems = computed(() => {
  if (!query.value.trim()) return []
  return items.value
    .filter(item =>
      matchesSmartSearch(query.value, [
        item.sku,
        item.name,
        item.pipe_type,
        item.size,
        item.class_type,
        `gudang ${item.gudang || ''}`,
        `blok ${item.blok || ''}`,
        `${item.gudang || ''} ${item.blok || ''}`,
        item.sloc
      ])
    )
    .sort((a, b) => (b.current_stock || 0) - (a.current_stock || 0))
    .slice(0, 8)
})

const matchedTransactions = computed(() => {
  if (!query.value.trim()) return []
  return transactions.value
    .filter(t =>
      matchesSmartSearch(query.value, [
        t.kode_material,
        t.transaction_number,
        t.reference_number,
        t.notes,
        t.created_by,
        `gudang ${t.gudang || ''}`,
        `blok ${t.blok || ''}`,
        t.sloc
      ])
    )
    .sort((a, b) => (parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)) - (parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)))
    .slice(0, 6)
})

const goTo = (path: string) => {
  emit('close')
  router.push(path)
}

const openStockItem = (item: InventoryItem) => {
  emit('close')
  if (item.gudang && item.blok) {
    router.push({ path: '/', query: { gudang: item.gudang, blok: item.blok } })
  } else {
    router.push('/total-stok')
  }
}

const runShortcut = (sc: { route?: string; url?: string }) => {
  emit('close')
  if (sc.url && import.meta.client) {
    window.open(sc.url, '_blank', 'noopener,noreferrer')
  } else if (sc.route) {
    router.push(sc.route)
  }
}

const copyText = async (val: string, label: string) => {
  if (!import.meta.client || !val) return
  try {
    await navigator.clipboard.writeText(val)
    toast.showSuccess(`${label} "${val}" disalin!`)
  } catch {
    toast.showError('Gagal menyalin ke clipboard')
  }
}
</script>
