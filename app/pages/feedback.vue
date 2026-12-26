<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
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
        <div v-if="sent" class="p-4 bg-green-50 border border-green-200 text-green-700 text-xs rounded-md">
          ✓ Terima kasih! Feedback Anda telah terkirim ke tim IT WMS Spindo.
        </div>

        <div class="space-y-4 text-xs">
          <div>
            <label class="block text-gray-500 mb-1">Nama Petugas</label>
            <input v-model="author" type="text" class="appsheet-input" />
          </div>

          <div>
            <label class="block text-gray-500 mb-1">Kategori Masukan</label>
            <select class="appsheet-input bg-white">
              <option>Usulan Fitur Baru</option>
              <option>Kendala Stok / Perhitungan</option>
              <option>Pertanyaan Operasional</option>
            </select>
          </div>

          <div>
            <label class="block text-gray-500 mb-1">Pesan / Laporan Lapangan</label>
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
