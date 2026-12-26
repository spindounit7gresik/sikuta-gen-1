import { useWarehouse } from './useWarehouse'
import { useOperator } from './useOperator'
import type { InventoryItem } from '~/types/inventory'

export const usePipeActions = () => {
  const { warehouses, categories, addItem, updateItem, addTransaction } = useWarehouse()
  const { activeOperator } = useOperator()

  const executeMuat = async (
    pipe: InventoryItem,
    payload: { quantity: number; docNumber: string; notes: string; tanggal: string }
  ) => {
    const perPcKg = pipe.current_stock > 0 && pipe.tonase_kg ? pipe.tonase_kg / pipe.current_stock : 63.24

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
      sloc: pipe.sloc || 'AAAA',
      items: [{ item_id: pipe.id, quantity: payload.quantity, unit_cost: pipe.unit_cost }]
    })

    await updateItem(pipe.id, {
      tonase_kg: Number((Math.max(0, pipe.current_stock) * perPcKg).toFixed(2))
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
    if (pipe) {
      const perPcKg = pipe.current_stock > 0 && pipe.tonase_kg ? pipe.tonase_kg / pipe.current_stock : 63.24

      await addTransaction({
        transaction_type: 'IN',
        target_warehouse_id: pipe.warehouse_id,
        reference_number: payload.docNumber,
        transaction_date: payload.tanggal.slice(0, 10),
        status: 'completed',
        notes: payload.notes,
        created_by: activeOperator.value,
        kode_material: `${pipe.name} ${pipe.sku}`,
        gudang: pipe.gudang || payload.gudang,
        blok: pipe.blok || payload.blok,
        sloc: pipe.sloc || payload.sloc,
        items: [{ item_id: pipe.id, quantity: payload.quantity, unit_cost: pipe.unit_cost }]
      })

      await updateItem(pipe.id, {
        tonase_kg: Number((pipe.current_stock * perPcKg).toFixed(2)),
        tanggal_masuk_tumpukan: payload.tanggal.slice(0, 10)
      })

      return { message: `Penerimaan +${payload.quantity} ${pipe.unit} ${pipe.sku} berhasil dicatat!` }
    }

    const newItem = await addItem({
      sku: payload.sku,
      name: payload.name,
      category_id: categories.value[1]?.id || categories.value[0]?.id || '',
      warehouse_id: warehouses.value[0]?.id || '',
      rack_location: `RAK-${payload.gudang}${payload.blok}-01`,
      gudang: payload.gudang,
      blok: payload.blok,
      sloc: payload.sloc,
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
      sloc: payload.sloc,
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

    await addTransaction({
      transaction_type: 'TRANSFER',
      source_warehouse_id: pipe.warehouse_id,
      reference_number: payload.docNumber,
      transaction_date: payload.tanggal.slice(0, 10),
      status: 'completed',
      notes: `Transfer ${payload.quantity} ${pipe.unit} (${pipe.sku}) dari Gudang ${pipe.gudang || 'A'} Blok ${pipe.blok || 'A1'} ke Gudang ${payload.targetGudang} Blok ${payload.targetBlok}`,
      created_by: activeOperator.value,
      kode_material: `${pipe.name} ${pipe.sku}`,
      gudang: payload.targetGudang,
      blok: payload.targetBlok,
      sloc: pipe.sloc || 'AAAA',
      items: [{ item_id: pipe.id, quantity: payload.quantity, unit_cost: pipe.unit_cost }]
    })

    const remaining = Math.max(0, pipe.current_stock - payload.quantity)
    await updateItem(pipe.id, {
      current_stock: remaining,
      tonase_kg: Number((remaining * perPcKg).toFixed(2))
    })

    return `Transfer ${payload.quantity} ${pipe.unit} ke Gudang ${payload.targetGudang} Blok ${payload.targetBlok} berhasil!`
  }

  return {
    executeMuat,
    executePenerimaan,
    executeTransfer
  }
}
