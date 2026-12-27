<template>
  <div class="fixed inset-0 z-[100] flex justify-end backdrop-blur-xs" :style="{ backgroundColor: 'var(--color-surface-overlay)' }">
    <div
      class="w-full max-w-xl h-full border-l flex flex-col shadow-2xl overflow-hidden"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
    >
      <!-- HEADER -->
      <div
        class="px-5 pb-3.5 border-b flex items-center gap-2.5 flex-shrink-0"
        :style="{
          borderColor: 'var(--color-border-primary)',
          backgroundColor: 'var(--color-surface-elevated)',
          paddingTop: 'calc(0.875rem + env(safe-area-inset-top, 0px))'
        }"
      >
        <button
          @click="$emit('close')"
          type="button"
          class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
          :style="{ color: 'var(--color-text-secondary)' }"
        >
          ✕
        </button>
        <h3 class="text-sm sm:text-[15px] font-semibold" :style="{ color: 'var(--color-text-primary)' }">
          Rekap Muatan Form Muat
        </h3>
      </div>

      <!-- FORM BODY -->
      <form @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
        <!-- 1. TANGGAL* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Tanggal<span style="color: #E53935;">*</span>
          </label>
          <input
            v-model="form.tanggal"
            type="datetime-local"
            required
            class="appsheet-input"
          />
        </div>

        <!-- 2. KETERANGAN* (ADD OR SEARCH DROPDOWN - 976+ PT CUSTOMERS FROM SHEETS) -->
        <div class="relative">
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Keterangan<span style="color: #E53935;">*</span>
          </label>
          <div class="relative">
            <input
              v-model="ketQuery"
              type="text"
              placeholder="Add or search Customer / PT Tujuan..."
              @focus="showKetDropdown = true"
              class="appsheet-input pr-9"
            />
            <button
              type="button"
              @click="showKetDropdown = !showKetDropdown"
              class="absolute inset-y-0 right-0 px-3 flex items-center cursor-pointer"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': showKetDropdown }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <div
            v-if="showKetDropdown"
            class="mt-1 max-h-60 overflow-y-auto rounded-xl border shadow-xl z-30 divide-y"
            :style="{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-primary)'
            }"
          >
            <button
              v-if="ketQuery.trim() && !exactKetMatch"
              type="button"
              @click="selectKeterangan(ketQuery.trim(), true)"
              class="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-red-50/50 cursor-pointer"
              style="color: #E53935;"
            >
              <span>＋</span>
              <span>Tambah Customer baru: "{{ ketQuery.trim() }}"</span>
            </button>

            <button
              v-for="cust in filteredCustomers"
              :key="cust"
              type="button"
              @click="selectKeterangan(cust, false)"
              class="w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors hover:bg-black/5 cursor-pointer"
              :style="ketQuery === cust
                ? { backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', fontWeight: '600' }
                : { color: 'var(--color-text-primary)' }"
            >
              {{ cust }}
            </button>
          </div>
        </div>

        <!-- 3. KELUAR* (STEPPER - / +) -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Keluar<span style="color: #E53935;">*</span>
          </label>
          <div
            class="flex items-center border-2 rounded-xl overflow-hidden"
            :style="{ borderColor: 'var(--color-input-border)', backgroundColor: 'var(--color-input-bg)' }"
          >
            <input
              v-model.number="form.keluar"
              type="number"
              min="0"
              required
              class="flex-1 px-3.5 py-2.5 text-sm outline-none bg-transparent font-semibold tabular-nums"
              :style="{ color: 'var(--color-text-primary)' }"
            />
            <button
              type="button"
              @click="form.keluar = Math.max(0, Number(form.keluar || 0) - 1)"
              class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              −
            </button>
            <button
              type="button"
              @click="form.keluar = Number(form.keluar || 0) + 1"
              class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              +
            </button>
          </div>
          <p class="text-[11px] mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
            Stok tersedia saat ini: {{ item.current_stock }} {{ item.unit }}
          </p>
        </div>

        <!-- 4. NOMOR DOKUMEN* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Nomor Dokumen<span style="color: #E53935;">*</span>
          </label>
          <input
            v-model="form.nomorDokumen"
            type="text"
            required
            placeholder="Contoh: 988/SJAG atau 8010753275"
            class="appsheet-input font-mono"
          />
        </div>

        <!-- 5. PETUGAS* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Petugas<span style="color: #E53935;">*</span>
          </label>
          <span
            class="inline-block px-4 py-1.5 rounded-full border text-xs font-semibold"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)'
            }"
          >
            {{ operatorName }}
          </span>
        </div>

        <!-- 6. GAMBAR -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">Gambar</label>
          <label
            class="w-full py-4 px-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-black/5 transition-colors"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <img v-if="previewUrl" :src="previewUrl" alt="Preview" class="max-h-32 rounded-lg object-contain" />
            <svg v-else class="w-6 h-6" :style="{ color: 'var(--color-text-secondary)' }" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
              <circle cx="12" cy="12" r="3.2" />
            </svg>
            <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ previewUrl ? 'Ganti foto bukti muat' : 'Ketuk ikon kamera untuk foto bukti muat (opsional)' }}
            </span>
            <input type="file" accept="image/*" capture="environment" class="hidden" @change="onFileChange" />
          </label>
        </div>

        <!-- 7. KODE MATERIAL* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Kode Material<span style="color: #E53935;">*</span>
          </label>
          <div
            class="inline-block px-4 py-1.5 rounded-full border text-xs font-semibold uppercase"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)'
            }"
          >
            {{ item.name }} {{ item.sku }}
          </div>
        </div>

        <!-- 8. GUDANG* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Gudang<span style="color: #E53935;">*</span>
          </label>
          <div
            class="w-full py-2.5 rounded-lg text-center text-sm font-bold text-white"
            style="background-color: #E53935;"
          >
            {{ item.gudang || defaultGudang }}
          </div>
        </div>

        <!-- 9. BLOK* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Blok<span style="color: #E53935;">*</span>
          </label>
          <span
            class="inline-block px-4 py-1.5 rounded-full border text-xs font-semibold"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)'
            }"
          >
            {{ item.blok || defaultBlok }}
          </span>
        </div>
      </form>

      <!-- BOTTOM ACTION BAR -->
      <div
        class="px-5 pt-3 border-t flex items-center gap-3 flex-shrink-0"
        :style="{
          borderColor: 'var(--color-border-primary)',
          backgroundColor: 'var(--color-surface-elevated)',
          paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))'
        }"
      >
        <button type="button" @click="$emit('close')" class="btn-appsheet-cancel flex-1 !py-2.5">Cancel</button>
        <button type="button" @click="handleSubmit" class="btn-appsheet-save flex-1 !py-2.5">Save</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { InventoryItem } from '~/types/inventory'
import { useMasterData } from '~/composables/useMasterData'
import { useToast } from '~/composables/useToast'

const props = defineProps<{
  item: InventoryItem
  operatorName: string
  defaultGudang?: string
  defaultBlok?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: { quantity: number; docNumber: string; notes: string; tanggal: string }): void
}>()

const { masterCustomers, loadMasterData, addCustomCustomer } = useMasterData()
const { showError } = useToast()

onMounted(() => {
  loadMasterData()
})

const toLocalDatetimeInput = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

const form = ref({
  tanggal: toLocalDatetimeInput(),
  keluar: 0,
  nomorDokumen: ''
})

const ketQuery = ref('')
const showKetDropdown = ref(false)

const filteredCustomers = computed(() => {
  const q = ketQuery.value.trim().toLowerCase()
  if (!q) return masterCustomers.value.slice(0, 80)
  return masterCustomers.value.filter(c => c.toLowerCase().includes(q)).slice(0, 80)
})

const exactKetMatch = computed(() => {
  const q = ketQuery.value.trim().toLowerCase()
  if (!q) return false
  return masterCustomers.value.some(c => c.toLowerCase() === q)
})

const selectKeterangan = (val: string, isNew: boolean) => {
  ketQuery.value = val
  showKetDropdown.value = false
  if (isNew) {
    addCustomCustomer(val)
  }
}

const previewUrl = ref<string | null>(null)

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    previewUrl.value = URL.createObjectURL(file)
  }
}

const handleSubmit = () => {
  const qty = Number(form.value.keluar || 0)
  if (qty <= 0) {
    showError('Jumlah Keluar harus lebih dari 0!')
    return
  }
  const finalNotes = ketQuery.value.trim()
  if (!finalNotes) {
    showError('Keterangan (Customer / Tujuan) wajib dipilih atau diisi!')
    return
  }
  if (!form.value.nomorDokumen.trim()) {
    showError('Nomor Dokumen wajib diisi!')
    return
  }

  addCustomCustomer(finalNotes)

  emit('submit', {
    quantity: qty,
    docNumber: form.value.nomorDokumen.trim(),
    notes: finalNotes,
    tanggal: form.value.tanggal
  })
}
</script>
