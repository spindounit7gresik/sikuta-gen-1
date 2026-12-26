<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border font-mono font-semibold tabular-nums leading-none tracking-tight select-none transition-colors"
    :class="[sizeClass, toneClass]"
  >
    <span
      class="inline-flex items-center justify-center rounded-full flex-shrink-0"
      :class="[iconWrapClass, iconBgClass]"
    >
      <!-- IN / Positive -->
      <svg
        v-if="resolvedTone === 'in'"
        :class="svgClass"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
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
        stroke-width="2.6"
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
        stroke-width="2.4"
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
        stroke-width="2.6"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14" />
      </svg>
    </span>

    <span>{{ displayValue }}</span>
    <span v-if="unit" class="font-sans font-medium opacity-75 text-[10px]">{{ unit }}</span>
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

const toneClass = computed(() => {
  switch (resolvedTone.value) {
    case 'in':
      return 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
    case 'out':
      return 'bg-rose-500/12 border-rose-500/30 text-rose-700 dark:text-rose-300'
    case 'transfer':
      return 'bg-sky-500/12 border-sky-500/30 text-sky-700 dark:text-sky-300'
    default:
      return 'bg-slate-500/10 border-slate-500/25 text-slate-600 dark:text-slate-300'
  }
})

const iconBgClass = computed(() => {
  switch (resolvedTone.value) {
    case 'in':
      return 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
    case 'out':
      return 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
    case 'transfer':
      return 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
    default:
      return 'bg-slate-500/15 text-slate-500 dark:text-slate-400'
  }
})
</script>
