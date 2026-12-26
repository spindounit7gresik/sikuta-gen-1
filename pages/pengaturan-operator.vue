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
          type="button" 
          @click="handleCancel"
          class="btn-appsheet-cancel"
        >
          Cancel
        </button>
        <button 
          type="button" 
          @click="handleSave"
          class="btn-appsheet-save"
        >
          Save
        </button>
      </div>
    </div>

    <!-- MAIN FORM BODY -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="max-w-2xl mx-auto space-y-6 pt-2">
        <!-- INSTRUCTION TEXT -->
        <p class="text-sm leading-relaxed font-normal" :style="{ color: 'var(--color-text-secondary)' }">
          Masukkan password dan pilih nama operator anda. Bila kolom operator menjadi nama anda, maka berarti benar. Bila salah, akan menjadi guest.
        </p>

        <!-- FORM CONTROLS -->
        <div class="space-y-6 pt-2">
          <!-- FIELD 1: PASS -->
          <div>
            <label class="block text-xs font-normal mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Pass
            </label>
            <input 
              v-model="inputPass"
              type="password"
              class="appsheet-input"
              placeholder="Masukkan password operator"
              @input="updateComputedOperator"
            />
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
            <p v-if="computedOperator === 'guest'" class="text-[11px] mt-1.5" :style="{ color: 'var(--color-danger-text)' }">
              Password tidak cocok dengan nama yang dipilih.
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

const router = useRouter()
const { operators, activeOperator, enteredPass, selectedName, verifyAndSave } = useOperator()

const inputPass = ref(enteredPass.value || activeOperator.value)
const selectedNameInput = ref(selectedName.value || activeOperator.value)
const computedOperator = ref(activeOperator.value)

const updateComputedOperator = () => {
  const op = operators.find(o => o.name === selectedNameInput.value)
  if (op && op.pass.toLowerCase() === inputPass.value.trim().toLowerCase()) {
    computedOperator.value = op.name
  } else if (inputPass.value.trim().toLowerCase() === selectedNameInput.value.trim().toLowerCase()) {
    computedOperator.value = selectedNameInput.value
  } else {
    computedOperator.value = 'guest'
  }
}

const quickSelectOperator = (name: string, pass: string) => {
  selectedNameInput.value = name
  inputPass.value = pass
  updateComputedOperator()
}

const handleCancel = () => {
  inputPass.value = enteredPass.value
  selectedNameInput.value = selectedName.value
  computedOperator.value = activeOperator.value
  router.push('/')
}

const handleSave = () => {
  verifyAndSave(inputPass.value, selectedNameInput.value)
  router.push('/')
}

onMounted(() => {
  inputPass.value = enteredPass.value || activeOperator.value
  selectedNameInput.value = selectedName.value || activeOperator.value
  updateComputedOperator()
})
</script>
