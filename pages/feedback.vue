<template>
  <div class="flex-1 flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div 
      class="h-14 px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
        Feedback & Bantuan
      </h2>

      <div class="flex items-center gap-3">
        <button type="button" @click="sent = true" class="btn-appsheet-save">
          Kirim Feedback
        </button>
      </div>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="max-w-2xl mx-auto space-y-6">
        <div 
          v-if="sent" 
          class="p-4 border text-xs rounded-lg flex items-center justify-between"
          :style="{ backgroundColor: 'var(--color-success-bg)', borderColor: 'var(--color-success-border)', color: 'var(--color-success-text)' }"
        >
          <span>✓ Terima kasih! Feedback Anda telah terkirim ke tim IT WMS Spindo.</span>
          <button @click="sent = false" class="cursor-pointer">✕</button>
        </div>

        <div class="p-6 border rounded-lg surface-card shadow-2xs space-y-4 text-xs" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div>
            <label class="block mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Nama Petugas</label>
            <input v-model="author" type="text" class="appsheet-input" />
          </div>

          <div>
            <label class="block mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Kategori Masukan</label>
            <select class="appsheet-input">
              <option>Usulan Fitur Baru</option>
              <option>Kendala Stok / Perhitungan</option>
              <option>Pertanyaan Operasional</option>
            </select>
          </div>

          <div>
            <label class="block mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Pesan / Laporan Lapangan</label>
            <textarea rows="4" placeholder="Tuliskan masukan atau kendala di lapangan..." class="appsheet-input"></textarea>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useOperator } from '~/composables/useOperator'

const { activeOperator } = useOperator()
const author = ref(activeOperator.value)
const sent = ref(false)
</script>
