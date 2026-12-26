<template>
  <div class="grid grid-cols-4 gap-2 sm:gap-4 max-w-md pb-4 border-b" :style="{ borderColor: 'var(--color-border-secondary)' }">
    <!-- 1. MUAT (IKON MOBIL / TRUK MERAH) -->
    <button @click="$emit('action', 'MUAT')" type="button" class="flex flex-col items-center gap-2 group cursor-pointer">
      <div class="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105" style="background-color: #E53935;">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-medium text-center" :style="{ color: 'var(--color-text-secondary)' }">Muat</span>
    </button>

    <!-- 2. PENERIMAAN (IKON PAKET / DOKUMEN MASUK HIJAU TOSKA) -->
    <button @click="$emit('action', 'PENERIMAAN_ITEM')" type="button" class="flex flex-col items-center gap-2 group cursor-pointer">
      <div class="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105" style="background-color: #0D9488;">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-medium text-center" :style="{ color: 'var(--color-text-secondary)' }">Penerimaan</span>
    </button>

    <!-- 3. TRANSFER BLOK (IKON KERETA / TRANSFER BIRU) -->
    <button @click="$emit('action', 'TRANSFER')" type="button" class="flex flex-col items-center gap-2 group cursor-pointer">
      <div class="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105" style="background-color: #1D4ED8;">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-medium text-center" :style="{ color: 'var(--color-text-secondary)' }">Transfer Blok</span>
    </button>

    <!-- 4. HISTORY PIPA (IKON GEDUNG / GUDANG KUNING ORANYE) -->
    <button @click="$emit('action', 'HISTORY')" type="button" class="flex flex-col items-center gap-2 group cursor-pointer">
      <div class="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105" style="background-color: #D97706;">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-medium text-center" :style="{ color: 'var(--color-text-secondary)' }">History Pipa</span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineEmits<{
  (e: 'action', kind: 'MUAT' | 'PENERIMAAN_ITEM' | 'TRANSFER' | 'HISTORY'): void
}>()
</script>
