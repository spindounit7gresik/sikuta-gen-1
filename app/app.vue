<template>
  <div class="min-h-screen bg-white text-gray-800 flex flex-col font-sans">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'

const { initStore } = useWarehouse()

onMounted(() => {
  initStore()
})
</script>
