import { useWarehouse } from './useWarehouse'
import { useOperator } from './useOperator'
import { computeNewSloc } from './useMasterData'
import type { InventoryItem } from '~/types/inventory'

export const usePipeActions = () => {
  const { items, warehouses, categories, addItem, updateItem, addTransaction } = useWarehouse()
  const { activeOperator } = useOperator()

  const executeMuat = async (
    pipe: InventoryItem,
    payload: { quantity: number; docNumber: string; notes: string; tanggal: string }
  ) => {
    const perPcKg = pipe.current_stock > 0 && pipe.tonase_kg ? pipe.tonase_kg / pipe.current_stock : 63.24
    const sloc = pipe.sloc || computeNewSloc(pipe.gudang || 'A', pipe.blok || 'A1')

    await addTransaction({
      transaction_type: 'OUT',
      source_warehouse_id: pipe.warehouse_id,
      reference_number: payload.docNumber,
      transaction_date: payload.tanggal.slice(0, 10),
      status: 'completed',
      notes: payload.notes,
      created_by: activeOperator.value,
      kode_material: `${pipe.name} ${pipe.sku}`,
      gudang: pipe.gudang || 'A',
      blok: pipe.blok || 'A1',
      sloc,
      items: [{ item_id: pipe.id, quantity: payload.quantity, unit_cost: pipe.unit_cost }]
    })

    await updateItem(pipe.id, {
      tonase_kg: Number((Math.max(0, pipe.current_stock) * perPcKg).toFixed(2)),
      sloc
    })

    return `Muat ${payload.quantity} ${pipe.unit} ${pipe.sku} berhasil dicatat!`
  }

  const executePenerimaan = async (
    pipe: InventoryItem | null,
    payload: {
      sku: string
      name: string
      quantity: number
      docNumber: string
      notes: string
      gudang: string
      blok: string
      sloc: string
      tanggal: string
    }
  ): Promise<{ message: string; createdId?: string }> => {
    const finalSloc = payload.sloc || computeNewSloc(payload.gudang, payload.blok)

    // Check if an item with the same SKU already exists in the target Gudang + Blok
    const existingTarget = pipe || items.value.find(i =>
      i.sku.trim().toUpperCase() === payload.sku.trim().toUpperCase() &&
      (i.gudang || 'A').trim().toUpperCase() === payload.gudang.trim().toUpperCase() &&
      (i.blok || 'A1').trim().toUpperCase() === payload.blok.trim().toUpperCase()
    ) || null

    if (existingTarget) {
      const perPcKg = existingTarget.current_stock > 0 && existingTarget.tonase_kg
        ? existingTarget.tonase_kg / existingTarget.current_stock
        : 63.24

      await addTransaction({
        transaction_type: 'IN',
        target_warehouse_id: existingTarget.warehouse_id,
        reference_number: payload.docNumber,
        transaction_date: payload.tanggal.slice(0, 10),
        status: 'completed',
        notes: payload.notes,
        created_by: activeOperator.value,
        kode_material: `${existingTarget.name} ${existingTarget.sku}`,
        gudang: existingTarget.gudang || payload.gudang,
        blok: existingTarget.blok || payload.blok,
        sloc: existingTarget.sloc || finalSloc,
        items: [{ item_id: existingTarget.id, quantity: payload.quantity, unit_cost: existingTarget.unit_cost }]
      })

      await updateItem(existingTarget.id, {
        tonase_kg: Number((existingTarget.current_stock * perPcKg).toFixed(2)),
        tanggal_masuk_tumpukan: payload.tanggal.slice(0, 10),
        sloc: existingTarget.sloc || finalSloc
      })

      return {
        message: `Penerimaan +${payload.quantity} ${existingTarget.unit} ${existingTarget.sku} berhasil dicatat!`,
        createdId: existingTarget.id
      }
    }

    const newItem = await addItem({
      sku: payload.sku,
      name: payload.name,
      category_id: categories.value[1]?.id || categories.value[0]?.id || '',
      warehouse_id: warehouses.value[0]?.id || '',
      rack_location: `Gudang ${payload.gudang} Blok ${payload.blok}`,
      gudang: payload.gudang,
      blok: payload.blok,
      sloc: finalSloc,
      unit: 'PC',
      min_stock: 50,
      max_stock: 0,
      current_stock: payload.quantity,
      tonase_kg: Number((payload.quantity * 63.24).toFixed(2)),
      max_stock_kg: 0,
      tanggal_masuk_tumpukan: payload.tanggal.slice(0, 10),
      unit_cost: 0,
      status: 'active'
    })

    await addTransaction({
      transaction_type: 'IN',
      target_warehouse_id: newItem.warehouse_id,
      reference_number: payload.docNumber,
      transaction_date: payload.tanggal.slice(0, 10),
      status: 'completed',
      notes: payload.notes,
      created_by: activeOperator.value,
      kode_material: `${newItem.name} ${newItem.sku}`,
      gudang: payload.gudang,
      blok: payload.blok,
      sloc: finalSloc,
      items: [{ item_id: newItem.id, quantity: payload.quantity, unit_cost: 0 }]
    })

    return {
      message: `Penerimaan ${newItem.name} (${payload.quantity} PC) berhasil disimpan!`,
      createdId: newItem.id
    }
  }

  const executeTransfer = async (
    pipe: InventoryItem,
    payload: {
      quantity: number
      targetGudang: string
      targetBlok: string
      docNumber: string
      tanggal: string
    }
  ) => {
    const perPcKg = pipe.current_stock > 0 && pipe.tonase_kg ? pipe.tonase_kg / pipe.current_stock : 63.24
    const targetSloc = computeNewSloc(payload.targetGudang, payload.targetBlok)

    await addTransaction({
      transaction_type: 'TRANSFER',
      source_warehouse_id: pipe.warehouse_id,
      reference_number: payload.docNumber,
      transaction_date: payload.tanggal.slice(0, 10),
      status: 'completed',
      notes: `Transfer ${payload.quantity} ${pipe.unit} (${pipe.sku}) dari Gudang ${pipe.gudang || 'A'} Blok ${pipe.blok || 'A1'} ke Gudang ${payload.targetGudang} Blok ${payload.targetBlok} (${targetSloc})`,
      created_by: activeOperator.value,
      kode_material: `${pipe.name} ${pipe.sku}`,
      gudang: payload.targetGudang,
      blok: payload.targetBlok,
      sloc: targetSloc,
      items: [{ item_id: pipe.id, quantity: payload.quantity, unit_cost: pipe.unit_cost }]
    })

    const remaining = Math.max(0, pipe.current_stock - payload.quantity)
    await updateItem(pipe.id, {
      current_stock: remaining,
      tonase_kg: Number((remaining * perPcKg).toFixed(2))
    })

    // Increment or create destination block stack
    const destStack = items.value.find(i =>
      i.sku.trim().toUpperCase() === pipe.sku.trim().toUpperCase() &&
      (i.gudang || '').trim().toUpperCase() === payload.targetGudang.trim().toUpperCase() &&
      (i.blok || '').trim().toUpperCase() === payload.targetBlok.trim().toUpperCase()
    )
    if (destStack) {
      const nextStock = destStack.current_stock + payload.quantity
      await updateItem(destStack.id, {
        current_stock: nextStock,
        tonase_kg: Number((nextStock * perPcKg).toFixed(2)),
        sloc: targetSloc
      })
    } else {
      await addItem({
        sku: pipe.sku,
        name: pipe.name,
        category_id: pipe.category_id || '',
        warehouse_id: pipe.warehouse_id || '',
        rack_location: `Gudang ${payload.targetGudang} Blok ${payload.targetBlok}`,
        gudang: payload.targetGudang,
        blok: payload.targetBlok,
        sloc: targetSloc,
        unit: pipe.unit || 'PC',
        min_stock: pipe.min_stock || 50,
        max_stock: pipe.max_stock || 0,
        current_stock: payload.quantity,
        tonase_kg: Number((payload.quantity * perPcKg).toFixed(2)),
        max_stock_kg: 0,
        tanggal_masuk_tumpukan: payload.tanggal.slice(0, 10),
        unit_cost: pipe.unit_cost || 0,
        status: 'active'
      })
    }

    return `Transfer ${payload.quantity} ${pipe.unit} ke Gudang ${payload.targetGudang} Blok ${payload.targetBlok} (${targetSloc}) berhasil!`
  }

  return {
    executeMuat,
    executePenerimaan,
    executeTransfer
  }
}
