<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border font-mono font-bold tabular-nums leading-none tracking-tight select-none transition-colors"
    :class="sizeClass"
    :style="badgeStyle"
  >
    <span
      class="inline-flex items-center justify-center rounded-full flex-shrink-0"
      :class="iconWrapClass"
      :style="iconWrapStyle"
    >
      <!-- IN / Positive -->
      <svg
        v-if="resolvedTone === 'in'"
        :class="svgClass"
        fill="none"
        stroke="currentColor"
        stroke-width="2.8"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
      </svg>

      <!-- OUT / Negative -->
      <svg
        v-else-if="resolvedTone === 'out'"
        :class="svgClass"
        fill="none"
        stroke="currentColor"
        stroke-width="2.8"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M7 7l10 10M17 17H8M17 17V8" />
      </svg>

      <!-- TRANSFER / Adjustment -->
      <svg
        v-else-if="resolvedTone === 'transfer'"
        :class="svgClass"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>

      <!-- NEUTRAL / Zero -->
      <svg
        v-else
        :class="svgClass"
        fill="none"
        stroke="currentColor"
        stroke-width="2.8"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14" />
      </svg>
    </span>

    <span>{{ displayValue }}</span>
    <span v-if="unit" class="font-sans font-semibold opacity-85 text-[10px]">{{ unit }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  type?: 'IN' | 'OUT' | 'TRANSFER' | 'ADJUSTMENT' | 'AUTO'
  value: number
  unit?: string
  size?: 'sm' | 'md'
}>(), {
  type: 'AUTO',
  unit: '',
  size: 'sm'
})

const resolvedTone = computed<'in' | 'out' | 'transfer' | 'neutral'>(() => {
  if (props.type === 'IN') return 'in'
  if (props.type === 'OUT') return 'out'
  if (props.type === 'TRANSFER' || props.type === 'ADJUSTMENT') return 'transfer'
  if (props.value > 0) return 'in'
  if (props.value < 0) return 'out'
  return 'neutral'
})

const displayValue = computed(() => {
  const abs = Math.abs(Number(props.value) || 0)
  const formatted = new Intl.NumberFormat('en-US').format(abs)
  if (resolvedTone.value === 'in') return `+${formatted}`
  if (resolvedTone.value === 'out') return `-${formatted}`
  if (resolvedTone.value === 'transfer') {
    return props.value < 0 ? `-${formatted}` : formatted
  }
  return '0'
})

const sizeClass = computed(() =>
  props.size === 'md'
    ? 'px-2.5 py-1 text-xs'
    : 'px-2 py-0.5 text-[11.5px]'
)

const iconWrapClass = computed(() =>
  props.size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
)

const svgClass = computed(() =>
  props.size === 'md' ? 'w-2.5 h-2.5' : 'w-2.5 h-2.5'
)

const badgeStyle = computed(() => {
  switch (resolvedTone.value) {
    case 'in':
      return {
        backgroundColor: 'var(--color-success-bg)',
        borderColor: 'var(--color-success-border)',
        color: 'var(--color-success-text)'
      }
    case 'out':
      return {
        backgroundColor: 'var(--color-danger-bg)',
        borderColor: 'var(--color-danger-border)',
        color: 'var(--color-danger-text)'
      }
    case 'transfer':
      return {
        backgroundColor: 'var(--color-info-bg)',
        borderColor: 'var(--color-info-border)',
        color: 'var(--color-info-text)'
      }
    default:
      return {
        backgroundColor: 'var(--color-badge-bg)',
        borderColor: 'var(--color-border-primary)',
        color: 'var(--color-text-secondary)'
      }
  }
})

const iconWrapStyle = computed(() => {
  switch (resolvedTone.value) {
    case 'in':
      return { backgroundColor: '#16a34a', color: '#ffffff' }
    case 'out':
      return { backgroundColor: '#dc2626', color: '#ffffff' }
    case 'transfer':
      return { backgroundColor: '#2563eb', color: '#ffffff' }
    default:
      return { backgroundColor: '#64748b', color: '#ffffff' }
  }
})
</script>
