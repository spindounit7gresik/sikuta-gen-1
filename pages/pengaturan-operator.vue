<template>
  <div class="flex-1 flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER (TITLE + CANCEL + SAVE BUTTONS) -->
    <div 
      class="h-14 px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
        Pengaturan Operator
      </h2>

      <div class="flex items-center gap-3">
        <button
          v-if="!isGuest"
          type="button"
          @click="handleLockGuest"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors hover:bg-red-50/50"
          :style="{ borderColor: 'var(--color-danger-border)', color: 'var(--color-danger-text)', backgroundColor: 'var(--color-danger-bg)' }"
        >
          Kunci (Guest)
        </button>
        <button 
          type="button" 
          @click="handleCancel"
          class="btn-appsheet-cancel"
        >
          Cancel
        </button>
        <button 
          type="button" 
          :disabled="isSubmitting"
          @click="handleSave"
          class="btn-appsheet-save disabled:opacity-60"
        >
          {{ isSubmitting ? 'Memeriksa...' : 'Save' }}
        </button>
      </div>
    </div>

    <!-- MAIN FORM BODY -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="max-w-2xl mx-auto space-y-6 pt-2">
        <!-- GUEST READ-ONLY BANNER -->
        <div
          v-if="isGuest"
          class="rounded-2xl p-4 sm:p-5 border flex items-start gap-3.5 shadow-sm"
          :style="{
            backgroundColor: 'var(--color-warning-bg)',
            borderColor: 'var(--color-warning-border)',
            color: 'var(--color-warning-text)'
          }"
        >
          <div class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-amber-500 text-white shadow-xs">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div class="text-xs sm:text-sm leading-relaxed">
            <div class="font-bold">Mode Guest (Hanya Lihat)</div>
            <p class="mt-0.5 opacity-90">
              Saat ini Anda berada di mode <strong>Guest</strong> (hanya bisa melihat data, tidak bisa input/edit/hapus). Pilih nama operator dan masukkan password operator Anda, lalu klik <strong>Save</strong> untuk mengaktifkan akses penuh.
            </p>
          </div>
        </div>

        <!-- INSTRUCTION TEXT -->
        <p class="text-sm leading-relaxed font-normal" :style="{ color: 'var(--color-text-secondary)' }">
          Masukkan password dan pilih nama operator anda, lalu klik <strong>Save</strong> (atau tekan Enter) untuk mengaktifkan operator.
        </p>

        <!-- FORM CONTROLS -->
        <div class="space-y-6 pt-2">
          <!-- FIELD 1: PASS -->
          <div>
            <label class="block text-xs font-normal mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Pass
            </label>
            <div class="relative">
              <input
                v-model="inputPass"
                :type="showPass ? 'text' : 'password'"
                class="appsheet-input pr-11"
                :style="hasFailedAttempt ? { borderColor: '#dc2626' } : {}"
                placeholder="Masukkan password operator"
                autocomplete="current-password"
                @input="updateComputedOperator"
                @keyup.enter="handleSave"
              />
              <button
                type="button"
                @click="showPass = !showPass"
                class="absolute inset-y-0 right-0 px-3 flex items-center justify-center cursor-pointer transition-colors hover:opacity-80"
                :style="{ color: 'var(--color-text-tertiary)' }"
                :title="showPass ? 'Sembunyikan password' : 'Lihat password'"
                :aria-label="showPass ? 'Sembunyikan password' : 'Lihat password'"
              >
                <!-- Eye Off (hide) -->
                <svg v-if="showPass" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
                <!-- Eye Open (show) -->
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
          </div>

          <!-- FIELD 2: NAMA -->
          <div>
            <label class="block text-xs font-normal mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Nama
            </label>
            <div class="relative">
              <select 
                v-model="selectedNameInput"
                class="appsheet-input appearance-none pr-8 cursor-pointer"
                @change="updateComputedOperator"
              >
                <option v-for="op in operators" :key="op.id" :value="op.name">
                  {{ op.name }}
                </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center px-2.5 pointer-events-none" :style="{ color: 'var(--color-text-tertiary)' }">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          <!-- FIELD 3: OPERATOR PILL -->
          <div>
            <label class="block text-xs font-normal mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Operator
            </label>
            <div class="inline-flex">
              <span 
                class="px-3.5 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5"
                :style="computedOperator === 'guest' 
                  ? { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', borderColor: 'var(--color-danger-border)' }
                  : { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderColor: 'var(--color-success-border)' }"
              >
                <span class="w-1.5 h-1.5 rounded-full" :style="{ backgroundColor: computedOperator === 'guest' ? '#dc2626' : '#16a34a' }"></span>
                {{ computedOperator }}
              </span>
            </div>
            <p v-if="hasFailedAttempt" class="text-[11px] mt-1.5 font-medium" :style="{ color: 'var(--color-danger-text)' }">
              Password tidak cocok dengan nama yang dipilih.
            </p>
            <p v-else-if="computedOperator === 'guest' && inputPass.trim()" class="text-[11px] mt-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Klik tombol <strong>Save</strong> di kanan atas (atau tekan <strong>Enter</strong>) untuk memverifikasi password.
            </p>
          </div>
        </div>

        <!-- OPERATOR LIST HELPER CARD -->
        <div class="mt-8 border rounded-lg p-4 surface-card" :style="{ borderColor: 'var(--color-border-primary)' }">
          <h4 class="text-xs font-semibold uppercase tracking-wider mb-2.5" :style="{ color: 'var(--color-text-tertiary)' }">
            Daftar Operator Terdaftar
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div 
              v-for="op in operators" 
              :key="op.id"
              class="p-2.5 rounded border transition-colors cursor-pointer"
              :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }"
              @click="selectedNameInput = op.name; updateComputedOperator()"
            >
              <div class="font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ op.name }}</div>
              <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">{{ op.role }} • {{ op.plant }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOperator } from '~/composables/useOperator'
import { useToast } from '~/composables/useToast'

const router = useRouter()
const { operators, activeOperator, isGuest, selectedName, fetchOperatorSession, verifyAndSave, lockToGuest } = useOperator()
const { showSuccess, showError } = useToast()

const inputPass = ref('')
const showPass = ref(false)
const hasFailedAttempt = ref(false)
const selectedNameInput = ref(selectedName.value || operators[0]?.name || '')
const computedOperator = ref(activeOperator.value || 'guest')
const isSubmitting = ref(false)

const updateComputedOperator = () => {
  hasFailedAttempt.value = false
  if (!inputPass.value.trim()) {
    computedOperator.value = activeOperator.value || 'guest'
  }
}

const handleCancel = () => {
  inputPass.value = ''
  showPass.value = false
  hasFailedAttempt.value = false
  selectedNameInput.value = isGuest.value ? (operators[0]?.name || '') : activeOperator.value
  computedOperator.value = activeOperator.value || 'guest'
  router.push('/')
}

const handleLockGuest = async () => {
  await lockToGuest()
  inputPass.value = ''
  showPass.value = false
  hasFailedAttempt.value = false
  computedOperator.value = 'guest'
  showError('Aplikasi dikunci ke mode Guest (Hanya Lihat).')
}

const handleSave = async () => {
  if (!inputPass.value.trim()) {
    showError('Silakan masukkan password operator terlebih dahulu.')
    return
  }
  hasFailedAttempt.value = false
  isSubmitting.value = true
  try {
    const result = await verifyAndSave(inputPass.value, selectedNameInput.value)
    computedOperator.value = result
    if (result === 'guest') {
      hasFailedAttempt.value = true
      showError('Password operator salah! Status tetap Guest (Hanya Lihat).')
      return
    }
    inputPass.value = ''
    showPass.value = false
    hasFailedAttempt.value = false
    showSuccess(`Operator aktif: ${result}. Akses penuh diaktifkan!`)
    router.push('/')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  await fetchOperatorSession()
  inputPass.value = ''
  selectedNameInput.value = isGuest.value ? (operators[0]?.name || '') : activeOperator.value
  computedOperator.value = activeOperator.value || 'guest'
})
</script>
