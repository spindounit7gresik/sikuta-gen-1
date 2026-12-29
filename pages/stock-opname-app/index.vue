<template>
  <div class="min-h-screen flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- STANDALONE TOPBAR (TANPA SIDEBAR SIKUTA) -->
    <div
      class="px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-3 min-w-0">
        <NuxtLink
          to="/app-gallery"
          class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors hover:bg-black/5 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          ← Kembali ke SIKUTA
        </NuxtLink>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h2 class="text-sm sm:text-base font-bold truncate" :style="{ color: 'var(--color-text-primary)' }">
              SPINDO Stock Opname Fisik
            </h2>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              Terintegrasi Neon &amp; Sheets
            </span>
          </div>
          <p class="text-[11px] truncate" :style="{ color: 'var(--color-text-tertiary)' }">
            Hitung fisik per gudang &amp; blok (Bundle + Pipa Lepas + AI Foto) langsung tersimpan ke Rekap Opname
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <span
          class="px-2.5 py-1 rounded-lg border font-mono text-xs font-bold"
          :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
        >
          🕒 {{ liveClock }}
        </span>
        <NuxtLink
          to="/stock-opname"
          class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors hover:bg-black/5"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          Tabel Rekap Opname →
        </NuxtLink>
      </div>
    </div>

    <!-- MAIN CONTENT -->
    <div class="flex-1 overflow-y-auto p-4 sm:p-6">
      <div class="max-w-5xl mx-auto space-y-5">
        <!-- RINGKASAN FISIK CARD -->
        <div class="rounded-2xl border p-4 sm:p-5 surface-card space-y-4" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">
              📊 Ringkasan Fisik Opname
            </div>
            <div class="flex items-center gap-1 p-1 rounded-lg border text-[11px]" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
              <button
                v-for="f in periodFilters"
                :key="f.id"
                type="button"
                @click="periodFilter = f.id"
                class="px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors"
                :style="periodFilter === f.id
                  ? { backgroundColor: '#E53935', color: '#ffffff' }
                  : { color: 'var(--color-text-secondary)' }"
              >
                {{ f.label }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div class="p-3.5 rounded-xl border text-center" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
              <div class="text-xl sm:text-2xl font-extrabold font-mono text-amber-500 tabular-nums">
                {{ summary.totalOpnames.toLocaleString('id-ID') }}
              </div>
              <div class="text-[10px] font-bold uppercase tracking-wider mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
                OPNAME TERCATAT
              </div>
            </div>
            <div class="p-3.5 rounded-xl border text-center" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
              <div class="text-xl sm:text-2xl font-extrabold font-mono text-emerald-500 tabular-nums">
                {{ summary.totalFisikPcs.toLocaleString('id-ID') }}
              </div>
              <div class="text-[10px] font-bold uppercase tracking-wider mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
                TOTAL PCS FISIK
              </div>
            </div>
            <div class="p-3.5 rounded-xl border text-center" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
              <div class="text-xl sm:text-2xl font-extrabold font-mono tabular-nums" :class="summary.selisihCount > 0 ? 'text-rose-500' : 'text-sky-500'">
                {{ summary.selisihCount.toLocaleString('id-ID') }}
              </div>
              <div class="text-[10px] font-bold uppercase tracking-wider mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
                ADA SELISIH
              </div>
            </div>
          </div>
        </div>

        <!-- VIEW A: PILIH GUDANG -->
        <template v-if="!selectedGudang">
          <h3 class="text-xs font-extrabold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
            🏭 PILIH GUDANG (KLIK UNTUK MEMBUKA PETA 36 BLOK)
          </h3>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              v-for="wh in warehouseCards"
              :key="wh.code"
              type="button"
              @click="selectedGudang = wh.code"
              class="text-left p-4 rounded-2xl border surface-card transition-all cursor-pointer hover:border-red-500/60 hover:shadow-md space-y-3"
              :style="{ borderColor: 'var(--color-border-primary)' }"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">
                  🏭 Gudang {{ wh.code }}
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  {{ wh.countedBlocks }}/36 Blok
                </span>
              </div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                {{ wh.activeItems }} tumpukan aktif • {{ wh.selisihCount }} selisih opname
              </div>
              <div class="w-full h-2 rounded-full overflow-hidden" :style="{ backgroundColor: 'var(--color-surface-secondary)' }">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  style="background: linear-gradient(90deg, #E53935 0%, #f59e0b 100%);"
                  :style="{ width: `${wh.pct}%` }"
                />
              </div>
            </button>
          </div>
        </template>

        <!-- VIEW B: PETA 36 BLOK DALAM GUDANG TERPILIH -->
        <template v-else-if="!selectedBlok">
          <div class="flex items-center justify-between gap-3">
            <button
              type="button"
              @click="selectedGudang = null"
              class="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              ← Semua Gudang
            </button>
            <h3 class="text-sm font-extrabold" :style="{ color: 'var(--color-text-primary)' }">
              Peta 36 Blok — Gudang {{ selectedGudang }}
            </h3>
            <span class="text-xs font-mono" :style="{ color: 'var(--color-text-tertiary)' }">Klik blok untuk opname</span>
          </div>

          <div class="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            <button
              v-for="blk in gudangBlokGrid"
              :key="blk.code"
              type="button"
              @click="openBlokOpname(blk.code)"
              class="p-3 rounded-xl border text-left transition-all cursor-pointer hover:scale-[1.02] space-y-1"
              :style="{
                backgroundColor: blk.hasSelisih
                  ? 'rgba(229, 57, 53, 0.1)'
                  : blk.opnameCount > 0
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'var(--color-surface-elevated)',
                borderColor: blk.hasSelisih
                  ? 'rgba(229, 57, 53, 0.5)'
                  : blk.opnameCount > 0
                    ? 'rgba(16, 185, 129, 0.45)'
                    : 'var(--color-border-primary)'
              }"
            >
              <div class="flex items-center justify-between">
                <span class="font-mono font-extrabold text-sm" :style="{ color: 'var(--color-text-primary)' }">{{ blk.code }}</span>
                <span class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">{{ blk.sloc }}</span>
              </div>
              <div class="text-[11px]" :style="{ color: 'var(--color-text-secondary)' }">
                {{ blk.pipeCount }} pipa
              </div>
              <div class="text-[10px] font-semibold" :class="blk.hasSelisih ? 'text-rose-500' : blk.opnameCount > 0 ? 'text-emerald-600 dark:text-emerald-400' : ''" :style="!blk.hasSelisih && blk.opnameCount === 0 ? { color: 'var(--color-text-tertiary)' } : {}">
                {{ blk.hasSelisih ? '⚠️ Ada Selisih' : blk.opnameCount > 0 ? `✓ ${blk.opnameCount} Opname` : 'Belum Opname' }}
              </div>
            </button>
          </div>
        </template>

        <!-- VIEW C: INPUT OPNAME FISIK BLOK TERPILIH -->
        <template v-else>
          <div class="flex items-center justify-between gap-3">
            <button
              type="button"
              @click="selectedBlok = null"
              class="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              ← Peta Blok GD {{ selectedGudang }}
            </button>
            <div class="font-extrabold text-sm" :style="{ color: 'var(--color-text-primary)' }">
              Gudang {{ selectedGudang }} • Blok {{ selectedBlok }}
              <span class="font-mono text-xs ml-1" :style="{ color: 'var(--color-text-tertiary)' }">({{ computeNewSloc(selectedGudang, selectedBlok) }})</span>
            </div>
          </div>

          <div class="rounded-2xl border p-4 sm:p-5 surface-card space-y-4" :style="{ borderColor: 'var(--color-border-primary)' }">
            <div class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">
              📝 Input Hitungan Fisik (Bundle + Pipa Lepas)
            </div>

            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold mb-1" :style="{ color: 'var(--color-text-secondary)' }">Pilih Material di Blok Ini</label>
                <select v-model="selectedSku" class="appsheet-input cursor-pointer">
                  <option value="">-- Pilih Pipa --</option>
                  <option v-for="p in blokPipes" :key="p.id" :value="p.sku">
                    {{ p.name }} ({{ p.sku }}) — Stok Sistem: {{ p.current_stock }} PC
                  </option>
                </select>
              </div>

              <!-- BUNDLE + LOOSE CALCULATOR -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block font-semibold mb-1" :style="{ color: 'var(--color-text-secondary)' }">Jumlah Bundle</label>
                  <input v-model.number="calcBundle" type="number" min="0" class="appsheet-input font-mono" />
                </div>
                <div>
                  <label class="block font-semibold mb-1" :style="{ color: 'var(--color-text-secondary)' }">Isi per Bundle (PC)</label>
                  <input v-model.number="calcPerBundle" type="number" min="0" class="appsheet-input font-mono" />
                </div>
                <div>
                  <label class="block font-semibold mb-1" :style="{ color: 'var(--color-text-secondary)' }">Pipa Lepas (PC)</label>
                  <input v-model.number="calcLoose" type="number" min="0" class="appsheet-input font-mono" />
                </div>
              </div>

              <!-- AI PHOTO PIPE COUNTER -->
              <div class="p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
                <div>
                  <div class="font-bold text-xs" :style="{ color: 'var(--color-text-primary)' }">🤖 AI Hitung Pipa Lepas dari Foto</div>
                  <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                    Ambil foto / pilih dari galeri untuk menghitung otomatis ujung pipa lepas
                  </div>
                </div>
                <label class="px-3.5 py-2 rounded-lg text-xs font-bold text-white cursor-pointer hover:opacity-90" style="background-color: #1D4ED8;">
                  {{ isCountingAi ? 'Menghitung AI...' : '📷 Foto / Galeri' }}
                  <input type="file" accept="image/*" class="hidden" :disabled="isCountingAi" @change="handleAiPhoto" />
                </label>
              </div>

              <!-- TOTAL RESULT PREVIEW -->
              <div class="p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3" style="background: rgba(16,185,129,0.08); border-color: rgba(16,185,129,0.35);">
                <div>
                  <div class="text-[11px] font-semibold uppercase" :style="{ color: 'var(--color-text-tertiary)' }">Total Fisik Terhitung</div>
                  <div class="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {{ computedTotalFisik.toLocaleString('id-ID') }} PC
                  </div>
                  <div v-if="selectedPipeObj" class="text-[11px] mt-0.5" :style="{ color: 'var(--color-text-secondary)' }">
                    Stok Sistem: <strong>{{ selectedPipeObj.current_stock }} PC</strong> •
                    Selisih:
                    <strong :class="(computedTotalFisik - Number(selectedPipeObj.current_stock || 0)) === 0 ? 'text-emerald-600' : 'text-rose-500'">
                      {{ computedTotalFisik - Number(selectedPipeObj.current_stock || 0) >= 0 ? '+' : '' }}{{ computedTotalFisik - Number(selectedPipeObj.current_stock || 0) }} PC
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  :disabled="isGuest || isSaving || !selectedSku"
                  @click="saveFisikOpname"
                  class="btn-appsheet-save !px-5 !py-2.5 disabled:opacity-50"
                >
                  {{ isSaving ? 'Menyimpan...' : 'Simpan Opname Fisik' }}
                </button>
              </div>
            </div>
          </div>
        </template>

        <!-- AKTIVITAS OPNAME TERBARU -->
        <div class="rounded-2xl border p-4 sm:p-5 surface-card space-y-3" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div class="font-bold text-xs uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
            ⚡ AKTIVITAS OPNAME TERBARU
          </div>
          <div v-if="recentOpnames.length === 0" class="text-xs py-4 text-center" :style="{ color: 'var(--color-text-tertiary)' }">
            Belum ada catatan opname pada periode ini.
          </div>
          <div v-else class="divide-y" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <div
              v-for="op in recentOpnames"
              :key="op.id"
              class="py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <div class="min-w-0">
                <div class="font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                  {{ op.sku }} • GD {{ op.gudang }} Blok {{ op.blok }}
                </div>
                <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                  👷 {{ op.operator || '-' }} • {{ op.tanggal_opname || '-' }}
                </div>
              </div>
              <div class="text-right flex-shrink-0 font-mono">
                <div class="font-bold" :style="{ color: 'var(--color-text-primary)' }">{{ Number(op.total_opname || 0).toLocaleString('id-ID') }} PC</div>
                <div class="text-[10px]" :class="Number(op.selisih || 0) === 0 ? 'text-emerald-500' : 'text-rose-500'">
                  Selisih: {{ Number(op.selisih || 0) >= 0 ? '+' : '' }}{{ Number(op.selisih || 0) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ALL_BLOKS, ALL_GUDANGS, computeNewSloc } from '~/composables/useMasterData'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import { useToast } from '~/composables/useToast'
import { parseSikutaTimestamp } from '~/utils/dateSort'

definePageMeta({
  layout: false
})

const { items, opnames, initStore } = useWarehouse()
const { activeOperator, isGuest } = useOperator()
const { showSuccess, showError } = useToast()

const liveClock = ref('--:--:--')
let clockTimer: ReturnType<typeof setInterval> | null = null

const updateClock = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  liveClock.value = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

onMounted(() => {
  initStore()
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
})

const periodFilters = [
  { id: 'today', label: 'Hari Ini' },
  { id: 'month', label: 'Bulan Ini' },
  { id: 'all', label: 'Semua' }
] as const
const periodFilter = ref<'today' | 'month' | 'all'>('all')

const filteredOpnames = computed(() => {
  const now = new Date()
  return (opnames.value || []).filter((op: any) => {
    if (periodFilter.value === 'all') return true
    const ts = parseSikutaTimestamp(op.tanggal_opname)
    if (!ts) return false
    const d = new Date(ts)
    if (periodFilter.value === 'today') {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
    }
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })
})

const summary = computed(() => {
  let totalFisikPcs = 0
  let selisihCount = 0
  for (const op of filteredOpnames.value as any[]) {
    totalFisikPcs += Number(op.total_opname || 0)
    if (Number(op.selisih || 0) !== 0) selisihCount++
  }
  return {
    totalOpnames: filteredOpnames.value.length,
    totalFisikPcs,
    selisihCount
  }
})

const selectedGudang = ref<string | null>(null)
const selectedBlok = ref<string | null>(null)
const selectedSku = ref('')
const calcBundle = ref(0)
const calcPerBundle = ref(0)
const calcLoose = ref(0)
const isSaving = ref(false)
const isCountingAi = ref(false)

const warehouseCards = computed(() => {
  return ALL_GUDANGS.map((code) => {
    const whOps = (filteredOpnames.value as any[]).filter(o => String(o.gudang || '').toUpperCase() === code)
    const countedBlocks = new Set(whOps.map(o => String(o.blok || '').toUpperCase())).size
    const selisihCount = whOps.filter(o => Number(o.selisih || 0) !== 0).length
    const activeItems = items.value.filter(i => String(i.gudang || '').toUpperCase() === code && Number(i.current_stock || 0) > 0).length
    return {
      code,
      countedBlocks,
      pct: Math.round((countedBlocks / 36) * 100),
      selisihCount,
      activeItems
    }
  })
})

const gudangBlokGrid = computed(() => {
  const g = selectedGudang.value || 'A'
  return ALL_BLOKS.map((code) => {
    const pipeCount = items.value.filter(i => String(i.gudang || '').toUpperCase() === g && String(i.blok || '').toUpperCase() === code && Number(i.current_stock || 0) > 0).length
    const ops = (filteredOpnames.value as any[]).filter(o => String(o.gudang || '').toUpperCase() === g && String(o.blok || '').toUpperCase() === code)
    return {
      code,
      sloc: computeNewSloc(g, code),
      pipeCount,
      opnameCount: ops.length,
      hasSelisih: ops.some(o => Number(o.selisih || 0) !== 0)
    }
  })
})

const blokPipes = computed(() => {
  if (!selectedGudang.value || !selectedBlok.value) return []
  return items.value.filter(
    i => String(i.gudang || '').toUpperCase() === selectedGudang.value && String(i.blok || '').toUpperCase() === selectedBlok.value
  )
})

const selectedPipeObj = computed(() => blokPipes.value.find(p => p.sku === selectedSku.value) || null)

const computedTotalFisik = computed(() => {
  return Math.max(0, Number(calcBundle.value || 0) * Number(calcPerBundle.value || 0) + Number(calcLoose.value || 0))
})

const openBlokOpname = (blokCode: string) => {
  selectedBlok.value = blokCode
  selectedSku.value = ''
  calcBundle.value = 0
  calcPerBundle.value = 0
  calcLoose.value = 0
}

const handleAiPhoto = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  isCountingAi.value = true
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Gagal membaca foto'))
      reader.readAsDataURL(file)
    })
    const res = await $fetch<{ ok: boolean; count?: number; notes?: string; error?: string }>('/api/opname/count-pipes', {
      method: 'POST',
      body: { image: dataUrl }
    })
    if (res.ok && typeof res.count === 'number') {
      calcLoose.value = res.count
      showSuccess(`AI mendeteksi ${res.count} pipa lepas! ${res.notes ? `(${res.notes})` : ''}`)
    } else {
      showError(res.error || 'AI belum dapat menghitung foto ini.')
    }
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal mengirim foto ke AI Counter.')
  } finally {
    isCountingAi.value = false
    input.value = ''
  }
}

const saveFisikOpname = async () => {
  if (!selectedGudang.value || !selectedBlok.value || !selectedSku.value) return
  isSaving.value = true
  try {
    await $fetch('/api/opname/save', {
      method: 'POST',
      body: {
        sku: selectedSku.value,
        gudang: selectedGudang.value,
        blok: selectedBlok.value,
        totalOpname: computedTotalFisik.value,
        totalStok: Number(selectedPipeObj.value?.current_stock || 0),
        operator: activeOperator.value || 'Operator'
      }
    })
    await initStore(true, true)
    showSuccess(`Opname fisik ${selectedSku.value} (${computedTotalFisik.value} PC) tersimpan ke Neon & antrean Sheets!`)
    calcBundle.value = 0
    calcPerBundle.value = 0
    calcLoose.value = 0
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal menyimpan opname fisik.')
  } finally {
    isSaving.value = false
  }
}

const recentOpnames = computed(() => {
  return [...(filteredOpnames.value as any[])]
    .sort((a, b) => (parseSikutaTimestamp(b.tanggal_opname) || 0) - (parseSikutaTimestamp(a.tanggal_opname) || 0))
    .slice(0, 12)
})
</script>
