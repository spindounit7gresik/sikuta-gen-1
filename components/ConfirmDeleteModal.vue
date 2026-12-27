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
      class="fixed inset-0 z-[9995] flex items-center justify-center p-4 backdrop-blur-xs"
      :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
      @click.self="!loading && $emit('cancel')"
    >
      <div
        class="w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden animate-modal-pop"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <div class="p-6 space-y-4">
          <!-- TOP ICON + TITLE -->
          <div class="flex items-start gap-3.5">
            <div
              class="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 border"
              :style="{
                backgroundColor: 'var(--color-danger-bg)',
                borderColor: 'var(--color-danger-border)',
                color: 'var(--color-danger-text)'
              }"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="text-base font-bold leading-snug" :style="{ color: 'var(--color-text-primary)' }">
                {{ title || 'Hapus Data?' }}
              </h3>
              <p class="text-xs mt-1 leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
                {{ message }}
              </p>
            </div>
          </div>

          <!-- OPTIONAL ITEM SUMMARY CARD -->
          <div
            v-if="itemTitle || itemSubtitle"
            class="p-3.5 rounded-xl border space-y-1"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
          >
            <div v-if="itemTitle" class="text-xs font-mono font-bold break-words" :style="{ color: 'var(--color-text-primary)' }">
              {{ itemTitle }}
            </div>
            <div v-if="itemSubtitle" class="text-xs break-words" :style="{ color: 'var(--color-text-secondary)' }">
              {{ itemSubtitle }}
            </div>
          </div>

          <!-- NOTE -->
          <div
            v-if="note"
            class="flex items-center gap-2 text-[11px] px-3 py-2 rounded-lg"
            :style="{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }"
          >
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ note }}</span>
          </div>
        </div>

        <!-- ACTION FOOTER -->
        <div
          class="px-6 py-3.5 border-t flex items-center justify-end gap-2.5"
          :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
        >
          <button
            type="button"
            :disabled="loading"
            @click="$emit('cancel')"
            class="btn-appsheet-cancel disabled:opacity-40"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="loading"
            @click="$emit('confirm')"
            class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md transition-all cursor-pointer hover:opacity-95 active:scale-95 disabled:opacity-60"
            style="background: linear-gradient(135deg, #E53935 0%, #B71C1C 100%);"
          >
            <span v-if="loading" class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
            <span>{{ loading ? 'Menghapus...' : (confirmLabel || 'Ya, Hapus') }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
defineProps<{
  open: boolean
  title?: string
  message: string
  itemTitle?: string
  itemSubtitle?: string
  note?: string
  confirmLabel?: string
  loading?: boolean
}>()

defineEmits<{
  (e: 'cancel'): void
  (e: 'confirm'): void
}>()
</script>

<style scoped>
@keyframes modalPop {
  0% { opacity: 0; transform: scale(0.94) translateY(6px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}
.animate-modal-pop {
  animation: modalPop 0.16s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
</style>
