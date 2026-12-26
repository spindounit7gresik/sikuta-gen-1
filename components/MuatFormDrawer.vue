<template>
  <div class="fixed inset-0 z-50 flex justify-end backdrop-blur-xs" :style="{ backgroundColor: 'var(--color-surface-overlay)' }">
    <div
      class="w-full max-w-xl h-full border-l flex flex-col shadow-2xl overflow-hidden"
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
          <h3 class="text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
            Rekap Muatan Form Muat
          </h3>
        </div>

        <div class="flex items-center gap-2 flex-shrink-0">
          <button type="button" @click="$emit('close')" class="btn-appsheet-cancel">Cancel</button>
          <button type="button" @click="handleSubmit" class="btn-appsheet-save">Save</button>
        </div>
      </div>

      <!-- FORM BODY -->
      <form @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-6 space-y-5 text-xs sm:text-sm">
        <!-- TANGGAL -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Tanggal<span style="color: #E53935;">*</span>
          </label>
          <input
            v-model="form.tanggal"
            type="datetime-local"
            required
            class="w-full px-3.5 py-2.5 border rounded text-sm outline-none"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-primary)'
            }"
          />
        </div>

        <!-- KETERANGAN -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Keterangan<span style="color: #E53935;">*</span>
          </label>
          <select
            v-model="form.keterangan"
            required
            class="w-full px-3.5 py-2.5 border rounded text-sm outline-none cursor-pointer"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-primary)'
            }"
          >
            <option value="" disabled>Pilih Customer / Tujuan...</option>
            <option value="PT. INTISUMBER BAJASAKTI">PT. INTISUMBER BAJASAKTI</option>
            <option value="PT. RANGKA RAYA">PT. RANGKA RAYA</option>
            <option value="SPINDO DEPO TANGERANG">SPINDO DEPO TANGERANG</option>
            <option value="Oper tahap 3">Oper tahap 3</option>
            <option value="Project Tiang Listrik (Gudang 3 & 4)">Project Tiang Listrik (Gudang 3 &amp; 4)</option>
            <option value="Lainnya">Lainnya (ketik manual)</option>
          </select>
          <input
            v-if="form.keterangan === 'Lainnya'"
            v-model="form.customKeterangan"
            type="text"
            placeholder="Masukkan keterangan..."
            class="mt-2 w-full px-3.5 py-2 border rounded text-sm outline-none"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-primary)'
            }"
          />
        </div>

        <!-- KELUAR (STEPPER - / +) -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Keluar<span style="color: #E53935;">*</span>
          </label>
          <div
            class="flex items-center border rounded overflow-hidden"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <input
              v-model.number="form.keluar"
              type="number"
              min="1"
              required
              class="flex-1 px-3.5 py-2.5 text-sm outline-none bg-transparent font-medium"
              :style="{ color: 'var(--color-text-primary)' }"
            />
            <button
              type="button"
              @click="form.keluar = Math.max(1, Number(form.keluar || 1) - 1)"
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

        <!-- NOMOR DOKUMEN -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Nomor Dokumen<span style="color: #E53935;">*</span>
          </label>
          <input
            v-model="form.nomorDokumen"
            type="text"
            required
            placeholder="Contoh: 988/SJAG atau 8010753275"
            class="w-full px-3.5 py-2.5 border rounded font-mono text-sm outline-none"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-primary)'
            }"
          />
        </div>

        <!-- PETUGAS -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Petugas<span style="color: #E53935;">*</span>
          </label>
          <span
            class="inline-block px-3.5 py-1.5 rounded-full border text-xs font-medium"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)'
            }"
          >
            {{ operatorName }}
          </span>
        </div>

        <!-- GAMBAR -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Gambar</label>
          <label
            class="w-full py-4 px-4 border rounded flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-black/5 transition-colors"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <img v-if="previewUrl" :src="previewUrl" alt="Preview" class="max-h-32 rounded object-contain" />
            <svg v-else class="w-6 h-6" :style="{ color: 'var(--color-text-secondary)' }" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
              <circle cx="12" cy="12" r="3.2" />
            </svg>
            <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ previewUrl ? 'Ganti foto bukti muat' : 'Ambil / pilih foto bukti muat (opsional)' }}
            </span>
            <input type="file" accept="image/*" capture="environment" class="hidden" @change="onFileChange" />
          </label>
        </div>

        <!-- KODE MATERIAL -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Kode Material<span style="color: #E53935;">*</span>
          </label>
          <div
            class="inline-block px-3.5 py-1.5 rounded-full border text-xs font-medium uppercase"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)'
            }"
          >
            {{ item.name }} {{ item.sku }}
          </div>
        </div>

        <!-- GUDANG (FULL RED BAR LIKE APPSHEET) -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Gudang<span style="color: #E53935;">*</span>
          </label>
          <div
            class="w-full py-2.5 rounded text-center text-sm font-semibold text-white"
            style="background-color: #E53935;"
          >
            {{ item.gudang || defaultGudang }}
          </div>
        </div>

        <!-- BLOK -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Blok<span style="color: #E53935;">*</span>
          </label>
          <span
            class="inline-block px-4 py-1.5 rounded-full border text-xs font-medium"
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { InventoryItem } from '~/types/inventory'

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

const toLocalDatetimeInput = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

const form = ref({
  tanggal: toLocalDatetimeInput(),
  keterangan: 'PT. INTISUMBER BAJASAKTI',
  customKeterangan: '',
  keluar: 1,
  nomorDokumen: ''
})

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
  if (qty <= 0 || !form.value.nomorDokumen.trim()) return

  const finalNotes = form.value.keterangan === 'Lainnya'
    ? (form.value.customKeterangan.trim() || 'Muat Barang')
    : form.value.keterangan

  emit('submit', {
    quantity: qty,
    docNumber: form.value.nomorDokumen.trim(),
    notes: finalNotes,
    tanggal: form.value.tanggal
  })
}
</script>
