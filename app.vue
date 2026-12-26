<template>
  <div class="min-h-screen flex flex-col surface-primary font-sans">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useTheme } from '~/composables/useTheme'

const { initStore } = useWarehouse()
const { isDark } = useTheme()

onMounted(() => {
  initStore()
})
</script>
