<template>
  <div
    class="grid gap-2.5 sm:gap-3 max-w-md pb-5 border-b"
    :class="isGuest ? 'grid-cols-1' : 'grid-cols-4'"
    :style="{ borderColor: 'var(--color-border-secondary)' }"
  >
    <!-- 1. MUAT (TRUK MERAH - HIDDEN FOR GUEST) -->
    <button
      v-if="!isGuest"
      @click="$emit('action', 'MUAT')"
      type="button"
      class="flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl border transition-all duration-200 group cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
    >
      <div
        class="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
        style="background: linear-gradient(135deg, #EF4444 0%, #B91C1C 100%);"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-semibold text-center leading-tight" :style="{ color: 'var(--color-text-primary)' }">Muat</span>
    </button>

    <!-- 2. PENERIMAAN (PAKET MASUK HIJAU TOSKA - HIDDEN FOR GUEST) -->
    <button
      v-if="!isGuest"
      @click="$emit('action', 'PENERIMAAN_ITEM')"
      type="button"
      class="flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl border transition-all duration-200 group cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
    >
      <div
        class="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
        style="background: linear-gradient(135deg, #14B8A6 0%, #0F766E 100%);"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-semibold text-center leading-tight" :style="{ color: 'var(--color-text-primary)' }">Penerimaan</span>
    </button>

    <!-- 3. TRANSFER BLOK (BIRU - HIDDEN FOR GUEST) -->
    <button
      v-if="!isGuest"
      @click="$emit('action', 'TRANSFER')"
      type="button"
      class="flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl border transition-all duration-200 group cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
    >
      <div
        class="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
        style="background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%);"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-semibold text-center leading-tight" :style="{ color: 'var(--color-text-primary)' }">Transfer</span>
    </button>

    <!-- 4. HISTORY PIPA (ORANYE AMBER) -->
    <button
      @click="$emit('action', 'HISTORY')"
      type="button"
      class="flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl border transition-all duration-200 group cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
    >
      <div
        class="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
        style="background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <span class="text-[11px] sm:text-xs font-semibold text-center leading-tight" :style="{ color: 'var(--color-text-primary)' }">History</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useOperator } from '~/composables/useOperator'

const { isGuest } = useOperator()

defineEmits<{
  (e: 'action', kind: 'MUAT' | 'PENERIMAAN_ITEM' | 'TRANSFER' | 'HISTORY'): void
}>()
</script>
