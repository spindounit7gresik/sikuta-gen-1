import { useWarehouse } from './useWarehouse'
import { useOperator } from './useOperator'
import { useSheetsQueue } from './useSheetsQueue'
import { computeNewSloc } from './useMasterData'
import type { InventoryItem } from '~/types/inventory'

export const usePipeActions = () => {
  const { items, warehouses, categories, addItem, updateItem, addTransaction } = useWarehouse()
  const { activeOperator } = useOperator()
  const { enqueueSheetsPush } = useSheetsQueue()

  // Convert datetime-local ("2026-12-27T21:35") to official SIKUTA format ("27/12/2026 21.35.00")
  const formatSikutaDateTimeInput = (raw: string) => {
    const pad = (n: number) => String(n).padStart(2, '0')
    const now = new Date()
    if (!raw) {
      return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}.${pad(now.getMinutes())}.${pad(now.getSeconds())}`
    }
    const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/)
    if (m) {
      const hh = m[4] ?? pad(now.getHours())
      const mm = m[5] ?? pad(now.getMinutes())
      const ss = m[6] ?? pad(now.getSeconds())
      return `${m[3]}/${m[2]}/${m[1]} ${hh}.${mm}.${ss}`
    }
    return raw
  }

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
      transaction_date: formatSikutaDateTimeInput(payload.tanggal),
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
        transaction_date: formatSikutaDateTimeInput(payload.tanggal),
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
      transaction_date: formatSikutaDateTimeInput(payload.tanggal),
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
    const asalGudang = (pipe.gudang || 'A').trim().toUpperCase()
    const asalBlok = (pipe.blok || 'A1').trim().toUpperCase()
    const asalSloc = pipe.sloc || computeNewSloc(asalGudang, asalBlok)

    const targetGudang = payload.targetGudang.trim().toUpperCase()
    const targetBlok = payload.targetBlok.trim().toUpperCase()
    const targetSloc = computeNewSloc(targetGudang, targetBlok)
    const trxTimestamp = formatSikutaDateTimeInput(payload.tanggal)

    // Ensure destination stack exists in rekap_status_stok first (start at 0 so the IN transaction adds +qty cleanly)
    let destStack = items.value.find(i =>
      i.sku.trim().toUpperCase() === pipe.sku.trim().toUpperCase() &&
      (i.gudang || '').trim().toUpperCase() === targetGudang &&
      (i.blok || '').trim().toUpperCase() === targetBlok
    )
    const initialDestStock = destStack ? Number(destStack.current_stock || 0) : 0

    if (!destStack) {
      destStack = await addItem({
        sku: pipe.sku,
        name: pipe.name,
        category_id: pipe.category_id || '',
        warehouse_id: targetGudang,
        rack_location: `Gudang ${targetGudang} Blok ${targetBlok}`,
        gudang: targetGudang,
        blok: targetBlok,
        sloc: targetSloc,
        unit: pipe.unit || 'PC',
        min_stock: pipe.min_stock || 50,
        max_stock: pipe.max_stock || 200,
        current_stock: 0,
        tonase_kg: 0,
        max_stock_kg: 0,
        tanggal_masuk_tumpukan: payload.tanggal.slice(0, 10),
        unit_cost: pipe.unit_cost || 0,
        status: 'active'
      })
    }

    // Atomic 1-request TRANSFER_PAIR: writes BOTH OUT (asal) and IN (tujuan) in 1 Neon transaction (~250ms)
    // and relays both OUT & IN sequentially to Google Sheets via the background queue
    const res = await $fetch<{
      sheetsPayload?: Record<string, any>
      sheetsPayloads?: Record<string, any>[]
    }>('/api/transactions', {
      method: 'POST',
      body: {
        transaction_type: 'TRANSFER_PAIR',
        reference_number: payload.docNumber,
        transaction_date: trxTimestamp,
        status: 'completed',
        created_by: activeOperator.value,
        kode_material: `${pipe.name} ${pipe.sku}`,
        sku: pipe.sku,
        gudang_asal: asalGudang,
        blok_asal: asalBlok,
        sloc_asal: asalSloc,
        gudang: targetGudang,
        blok: targetBlok,
        sloc: targetSloc,
        quantity: payload.quantity
      }
    })
    if (Array.isArray(res?.sheetsPayloads) && res.sheetsPayloads.length > 0) {
      for (const p of res.sheetsPayloads) {
        enqueueSheetsPush(p, `Transfer ${pipe.sku}`)
      }
    } else if (res?.sheetsPayload) {
      enqueueSheetsPush(res.sheetsPayload, `Transfer ${pipe.sku}`)
    }

    // Sync exact local & Neon tonase on source and destination stacks in parallel
    // (For same-block transfer pipe.id === destStack.id, net stock change is 0 so skip overwriting current_stock)
    if (pipe.id !== destStack.id) {
      const remaining = Math.max(0, Number(pipe.current_stock || 0) - payload.quantity)
      const finalDestStock = initialDestStock + payload.quantity
      await Promise.all([
        updateItem(pipe.id, {
          current_stock: remaining,
          tonase_kg: Number((remaining * perPcKg).toFixed(2)),
          sloc: asalSloc
        }),
        updateItem(destStack.id, {
          current_stock: finalDestStock,
          tonase_kg: Number((finalDestStock * perPcKg).toFixed(2)),
          sloc: targetSloc
        })
      ])
    }

    return `Transfer ${payload.quantity} ${pipe.unit} dari GD ${asalGudang} Blok ${asalBlok} ke GD ${targetGudang} Blok ${targetBlok} (${targetSloc}) berhasil!`
  }

  return {
    executeMuat,
    executePenerimaan,
    executeTransfer
  }
}
