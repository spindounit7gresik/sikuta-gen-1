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
          class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
          :style="{ color: 'var(--color-text-secondary)' }"
        >
          ✕
        </button>
        <h3 class="text-sm sm:text-[15px] font-semibold" :style="{ color: 'var(--color-text-primary)' }">
          Form Transfer Blok (Pindah Blok)
        </h3>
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

        <!-- LOKASI ASAL -->
        <div class="grid grid-cols-2 gap-3 p-3.5 rounded border" :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }">
          <div>
            <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Gudang Asal</div>
            <div class="font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">Gudang {{ item.gudang || defaultGudang }}</div>
          </div>
          <div>
            <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Blok Asal</div>
            <div class="font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">{{ item.blok || defaultBlok }}</div>
          </div>
        </div>

        <!-- GUDANG PENERIMA -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Gudang Penerima<span style="color: #E53935;">*</span>
          </label>
          <div class="grid grid-cols-4 border rounded overflow-hidden" :style="{ borderColor: 'var(--color-border-primary)' }">
            <button
              v-for="g in ['A', 'B', 'C', 'D']"
              :key="g"
              type="button"
              @click="form.targetGudang = g"
              class="py-2.5 text-center text-sm font-medium transition-colors cursor-pointer border-r last:border-r-0"
              :style="form.targetGudang === g
                ? { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8', color: '#ffffff', fontWeight: '700' }
                : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              {{ g }}
            </button>
          </div>
        </div>

        <!-- BLOK PENERIMA & SLOC TUJUAN -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Blok Penerima<span style="color: #E53935;">*</span>
            </label>
            <select
              v-model="form.targetBlok"
              class="appsheet-input cursor-pointer font-semibold"
            >
              <option v-for="b in bloks" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              SLOC Kartu Stok Tujuan
            </label>
            <div
              class="px-3.5 py-2.5 rounded-xl border font-mono text-sm font-bold flex items-center justify-between"
              :style="{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border-primary)',
                color: 'var(--color-text-primary)'
              }"
            >
              <span>{{ computeNewSloc(form.targetGudang, form.targetBlok) }}</span>
              <span class="text-[10px] font-sans font-normal" :style="{ color: 'var(--color-text-tertiary)' }">
                GD {{ form.targetGudang }} • {{ form.targetBlok }}
              </span>
            </div>
          </div>
        </div>

        <!-- JUMLAH (STEPPER - / +) -->
        <div>
          <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Jumlah<span style="color: #E53935;">*</span>
          </label>
          <div
            class="flex items-center border rounded overflow-hidden"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <input
              v-model.number="form.jumlah"
              type="number"
              min="1"
              required
              class="flex-1 px-3.5 py-2.5 text-sm outline-none bg-transparent font-medium"
              :style="{ color: 'var(--color-text-primary)' }"
            />
            <button
              type="button"
              @click="form.jumlah = Math.max(1, Number(form.jumlah || 1) - 1)"
              class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              −
            </button>
            <button
              type="button"
              @click="form.jumlah = Number(form.jumlah || 0) + 1"
              class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              +
            </button>
          </div>
          <p class="text-[11px] mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
            Stok tersedia di blok asal: {{ item.current_stock }} {{ item.unit }}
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
            placeholder="Contoh: TRF-001 atau 988/SJAG"
            class="w-full px-3.5 py-2.5 border rounded font-mono text-sm outline-none transition-colors"
            :style="{
              borderColor: validationError && !form.nomorDokumen.trim() ? '#E53935' : 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-primary)'
            }"
            @input="validationError = ''"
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

        <!-- GAMBAR BLOK ASAL & PENERIMA -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Gambar Blok Asal</label>
            <label
              class="w-full py-3 px-3 border rounded flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)' }"
            >
              <img v-if="previewAsal" :src="previewAsal" alt="Asal" class="max-h-24 rounded object-contain" />
              <svg v-else class="w-5 h-5" :style="{ color: 'var(--color-text-secondary)' }" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
              </svg>
              <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Foto Asal (opsional)</span>
              <input type="file" accept="image/*" class="hidden" @change="(e) => onFileChange(e, 'asal')" />
            </label>
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Gambar Blok Penerima</label>
            <label
              class="w-full py-3 px-3 border rounded flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)' }"
            >
              <img v-if="previewTujuan" :src="previewTujuan" alt="Penerima" class="max-h-24 rounded object-contain" />
              <svg v-else class="w-5 h-5" :style="{ color: 'var(--color-text-secondary)' }" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
              </svg>
              <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Foto Penerima (opsional)</span>
              <input type="file" accept="image/*" class="hidden" @change="(e) => onFileChange(e, 'tujuan')" />
            </label>
          </div>
        </div>
      </form>

      <!-- INLINE VALIDATION ALERT -->
      <div
        v-if="validationError"
        class="mx-5 mb-2 px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 flex-shrink-0"
        style="background-color: rgba(229, 57, 53, 0.1); border-color: rgba(229, 57, 53, 0.35); color: #E53935;"
      >
        <span>⚠️</span>
        <span>{{ validationError }}</span>
      </div>

      <!-- BOTTOM ACTION BAR -->
      <div
        class="px-5 pt-3 border-t flex items-center gap-3 flex-shrink-0"
        :style="{
          borderColor: 'var(--color-border-primary)',
          backgroundColor: 'var(--color-surface-elevated)',
          paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))'
        }"
      >
        <button type="button" :disabled="isSubmitting" @click="$emit('close')" class="btn-appsheet-cancel flex-1 !py-2.5 disabled:opacity-50">Cancel</button>
        <button type="button" :disabled="isSubmitting" @click="handleSubmit" class="btn-appsheet-save flex-1 !py-2.5 disabled:opacity-60">
          {{ isSubmitting ? 'Menyimpan...' : 'Save' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { InventoryItem } from '~/types/inventory'
import { ALL_BLOKS, computeNewSloc } from '~/composables/useMasterData'
import { useToast } from '~/composables/useToast'

const bloks = ALL_BLOKS
const { showError } = useToast()

const props = defineProps<{
  item: InventoryItem
  operatorName: string
  defaultGudang?: string
  defaultBlok?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: {
    quantity: number
    targetGudang: string
    targetBlok: string
    docNumber: string
    tanggal: string
  }): void
}>()

const toLocalDatetimeInput = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

const form = ref({
  tanggal: toLocalDatetimeInput(),
  targetGudang: props.item.gudang || props.defaultGudang || 'C',
  targetBlok: 'B2',
  jumlah: 1,
  nomorDokumen: ''
})

const previewAsal = ref<string | null>(null)
const previewTujuan = ref<string | null>(null)

const onFileChange = (e: Event, which: 'asal' | 'tujuan') => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const url = URL.createObjectURL(file)
    if (which === 'asal') previewAsal.value = url
    else previewTujuan.value = url
  }
}

const isSubmitting = ref(false)
const validationError = ref('')

const handleSubmit = () => {
  if (isSubmitting.value) return
  validationError.value = ''

  if (!form.value.tanggal) {
    validationError.value = 'Tanggal & jam transfer wajib diisi!'
    showError(validationError.value)
    return
  }
  if (!form.value.targetGudang) {
    validationError.value = 'Gudang Penerima wajib dipilih!'
    showError(validationError.value)
    return
  }
  if (!form.value.targetBlok.trim()) {
    validationError.value = 'Blok Penerima wajib dipilih!'
    showError(validationError.value)
    return
  }
  const qty = Number(form.value.jumlah || 0)
  if (qty <= 0) {
    validationError.value = 'Jumlah transfer harus lebih dari 0!'
    showError(validationError.value)
    return
  }
  if (!form.value.nomorDokumen.trim()) {
    validationError.value = 'Nomor Dokumen wajib diisi sebelum menyimpan!'
    showError(validationError.value)
    return
  }

  isSubmitting.value = true
  emit('submit', {
    quantity: qty,
    targetGudang: form.value.targetGudang,
    targetBlok: form.value.targetBlok.trim().toUpperCase(),
    docNumber: form.value.nomorDokumen.trim(),
    tanggal: form.value.tanggal
  })
}
</script>
