<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER (TITLE + CANCEL + SAVE BUTTONS) -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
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
        <p class="text-sm text-gray-700 leading-relaxed font-normal">
          Masukkan password dan pilih nama operator anda. Bila kolom operator menjadi nama anda, maka berarti benar. Bila salah, akan menjadi guest.
        </p>

        <!-- FORM CONTROLS -->
        <div class="space-y-6 pt-2">
          <!-- FIELD 1: PASS -->
          <div>
            <label class="block text-xs font-normal text-gray-500 mb-1.5">
              Pass
            </label>
            <input 
              v-model="inputPass"
              type="text"
              class="appsheet-input"
              placeholder="Masukkan password operator"
              @input="updateComputedOperator"
            />
          </div>

          <!-- FIELD 2: NAMA -->
          <div>
            <label class="block text-xs font-normal text-gray-500 mb-1.5">
              Nama
            </label>
            <div class="relative">
              <select 
                v-model="selectedNameInput"
                class="appsheet-input appearance-none pr-8 cursor-pointer bg-white"
                @change="updateComputedOperator"
              >
                <option v-for="op in operators" :key="op.id" :value="op.name">
                  {{ op.name }}
                </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center px-2.5 pointer-events-none text-gray-500">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          <!-- FIELD 3: OPERATOR PILL -->
          <div>
            <label class="block text-xs font-normal text-gray-500 mb-1.5">
              Operator
            </label>
            <div class="inline-flex">
              <span 
                class="px-4 py-1 rounded-full text-xs font-normal border transition-colors shadow-2xs"
                :class="computedOperator !== 'guest' 
                  ? 'border-gray-200 text-gray-700 bg-gray-50/70' 
                  : 'border-red-200 text-red-600 bg-red-50/50'"
              >
                {{ computedOperator }}
              </span>
            </div>
          </div>
        </div>

        <!-- SUCCESS ALERT -->
        <div v-if="savedSuccess" class="p-3 bg-green-50 border border-green-200 rounded-md text-xs text-green-700 flex items-center justify-between">
          <span>✓ Pengaturan operator berhasil disimpan. Operator aktif: <strong>{{ activeOperator }}</strong></span>
          <button @click="savedSuccess = false" class="text-green-500 hover:text-green-800">✕</button>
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

const inputPass = ref(enteredPass.value || 'Dendi Setiawan')
const selectedNameInput = ref(selectedName.value || 'Dendi Setiawan')
const computedOperator = ref('Dendi Setiawan')
const savedSuccess = ref(false)

const updateComputedOperator = () => {
  const target = operators.find(o => o.name === selectedNameInput.value)
  if (target && target.pass.toLowerCase() === inputPass.value.trim().toLowerCase()) {
    computedOperator.value = target.name
  } else if (inputPass.value.trim().toLowerCase() === selectedNameInput.value.trim().toLowerCase()) {
    computedOperator.value = selectedNameInput.value
  } else {
    computedOperator.value = 'guest'
  }
}

onMounted(() => {
  updateComputedOperator()
})

const handleSave = () => {
  const result = verifyAndSave(inputPass.value, selectedNameInput.value)
  computedOperator.value = result
  savedSuccess.value = true
  setTimeout(() => {
    savedSuccess.value = false
  }, 3500)
}

const handleCancel = () => {
  inputPass.value = enteredPass.value
  selectedNameInput.value = selectedName.value
  updateComputedOperator()
  router.push('/')
}
</script>
