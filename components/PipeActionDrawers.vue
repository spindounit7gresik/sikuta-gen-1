<template>
  <Teleport to="body">
    <MuatFormDrawer
      v-if="activeModal === 'MUAT' && item"
      :item="item"
      :operator-name="activeOperator || 'Dendi Setiawan'"
      :default-gudang="defaultGudang"
      :default-blok="defaultBlok"
      @close="$emit('close')"
      @submit="onMuat"
    />

    <PenerimaanFormDrawer
      v-else-if="(activeModal === 'PENERIMAAN' || activeModal === 'PENERIMAAN_ITEM')"
      :item="activeModal === 'PENERIMAAN_ITEM' ? item : null"
      :operator-name="activeOperator || 'Dendi Setiawan'"
      :default-gudang="defaultGudang"
      :default-blok="defaultBlok"
      @close="$emit('close')"
      @submit="onPenerimaan"
    />

    <TransferBlokFormDrawer
      v-else-if="activeModal === 'TRANSFER' && item"
      :item="item"
      :operator-name="activeOperator || 'Dendi Setiawan'"
      :default-gudang="defaultGudang"
      :default-blok="defaultBlok"
      @close="$emit('close')"
      @submit="onTransfer"
    />

    <HistoryPipaDrawer
      v-else-if="activeModal === 'HISTORY' && item"
      :item="item"
      :history="history"
      @close="$emit('close')"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { useOperator } from '~/composables/useOperator'
import { usePipeActions } from '~/composables/usePipeActions'
import type { InventoryItem, StockTransaction } from '~/types/inventory'

export type PipeModalKind = 'MUAT' | 'PENERIMAAN' | 'PENERIMAAN_ITEM' | 'TRANSFER' | 'HISTORY' | null

const props = defineProps<{
  activeModal: PipeModalKind
  item: InventoryItem | null
  history: StockTransaction[]
  defaultGudang?: string
  defaultBlok?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'done', payload: { message: string; createdId?: string }): void
}>()

const { activeOperator } = useOperator()
const { executeMuat, executePenerimaan, executeTransfer } = usePipeActions()

const onMuat = async (payload: { quantity: number; docNumber: string; notes: string; tanggal: string }) => {
  if (!props.item) return
  const message = await executeMuat(props.item, payload)
  emit('done', { message })
}

const onPenerimaan = async (payload: {
  sku: string
  name: string
  quantity: number
  docNumber: string
  notes: string
  gudang: string
  blok: string
  sloc: string
  tanggal: string
}) => {
  const targetItem = props.activeModal === 'PENERIMAAN_ITEM' ? props.item : null
  const result = await executePenerimaan(targetItem, payload)
  emit('done', result)
}

const onTransfer = async (payload: {
  quantity: number
  targetGudang: string
  targetBlok: string
  docNumber: string
  tanggal: string
}) => {
  if (!props.item) return
  const message = await executeTransfer(props.item, payload)
  emit('done', { message })
}
</script>
