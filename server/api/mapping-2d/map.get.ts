import { getNeonClient } from '~/server/utils/db'
import { ensureMapping2dAppSchema } from '~/server/utils/appSchemas'
import { computeNewSlocServer } from '~/server/utils/sikutaSync'
import { calcBundleBreakdown, isPipeDrat } from '~/utils/spindoPipeMath'

export async function syncMapping2dFromSikuta(sql: ReturnType<typeof getNeonClient>) {
  if (!sql) return null
  await ensureMapping2dAppSchema(sql)

  const prevRows = await sql`
    SELECT id, qty_pcs FROM mapping_2d_app.block_inventories
  `
  const prevMap = new Map<string, number>()
  for (const r of prevRows as any[]) {
    prevMap.set(String(r.id), Number(r.qty_pcs || 0))
  }

  const liveRows = await sql`
    SELECT
      computed_key, kode_material, gudang, blok, sloc_sap,
      jenis_pipa, ukuran, kelas, deskripsi,
      total_stok, tonase_kg, max_stock_pc
    FROM public.rekap_status_stok
    WHERE COALESCE(total_stok, 0) > 0
  `

  const nextRecords: any[] = []
  const nextIds = new Set<string>()
  const filledBlockKeys = new Set<string>()
  let totalPcs = 0
  let totalKg = 0
  let addedCount = 0
  let increasedCount = 0
  let decreasedCount = 0

  for (const r of liveRows as any[]) {
    const id = String(r.computed_key || '').trim()
    if (!id) continue
    const g = String(r.gudang || 'A').trim().toUpperCase()
    const b = String(r.blok || 'A1').trim().toUpperCase()
    const sloc = computeNewSlocServer(g, b)
    const sku = String(r.kode_material || '').trim()
    const nama = [r.jenis_pipa, r.ukuran, r.kelas].filter(Boolean).join(' ').trim() || String(r.deskripsi || sku)
    const qty = Math.max(0, Math.round(Number(r.total_stok || 0)))
    const kg = Number(r.tonase_kg || 0)
    const bd = calcBundleBreakdown(qty, r.ukuran || nama)

    nextIds.add(id)
    filledBlockKeys.add(`${g}:${b}`)
    totalPcs += qty
    totalKg += kg

    if (!prevMap.has(id)) {
      addedCount++
    } else {
      const oldQty = prevMap.get(id) || 0
      if (qty > oldQty) increasedCount++
      else if (qty < oldQty) decreasedCount++
    }

    nextRecords.push({
      id,
      sloc_code: sloc,
      gudang: g,
      blok: b,
      sku,
      nama_mudah: nama,
      size_label: String(r.ukuran || '').trim(),
      pipe_class: String(r.kelas || '').trim(),
      is_drat: isPipeDrat(sku, `${nama} ${r.deskripsi || ''}`),
      pcs_per_bundle: bd.pcsPerBundle,
      qty_bundles: bd.bundles,
      loose_pcs: bd.loosePcs,
      qty_pcs: qty,
      max_stock_pc: Math.round(Number(r.max_stock_pc || 0)),
      total_weight_kg: kg
    })
  }

  let removedCount = 0
  for (const oldId of prevMap.keys()) {
    if (!nextIds.has(oldId)) removedCount++
  }

  await sql`DELETE FROM mapping_2d_app.block_inventories`
  if (nextRecords.length > 0) {
    await sql`
      INSERT INTO mapping_2d_app.block_inventories (
        id, sloc_code, gudang, blok, sku, nama_mudah, size_label, pipe_class,
        is_drat, pcs_per_bundle, qty_bundles, loose_pcs, qty_pcs, max_stock_pc, total_weight_kg
      )
      SELECT
        id, sloc_code, gudang, blok, sku, nama_mudah, size_label, pipe_class,
        is_drat, pcs_per_bundle, qty_bundles, loose_pcs, qty_pcs, max_stock_pc, total_weight_kg
      FROM jsonb_to_recordset(${JSON.stringify(nextRecords)}::jsonb) AS x(
        id text, sloc_code text, gudang text, blok text, sku text, nama_mudah text,
        size_label text, pipe_class text, is_drat boolean, pcs_per_bundle integer,
        qty_bundles integer, loose_pcs integer, qty_pcs integer, max_stock_pc integer,
        total_weight_kg numeric
      )
    `
  }

  const logRows = await sql`
    INSERT INTO mapping_2d_app.sync_logs (
      total_blocks_filled, total_pcs, total_tons,
      added_count, increased_count, decreased_count, removed_count
    ) VALUES (
      ${filledBlockKeys.size}, ${totalPcs}, ${Number((totalKg / 1000).toFixed(2))},
      ${addedCount}, ${increasedCount}, ${decreasedCount}, ${removedCount}
    )
    RETURNING *
  `

  return {
    records: nextRecords,
    lastSync: logRows[0] || null
  }
}

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: false, schema: 'mapping_2d_app', inventories: [], lastSync: null }
  }

  await ensureMapping2dAppSchema(sql)

  let invRows = await sql`
    SELECT * FROM mapping_2d_app.block_inventories ORDER BY gudang ASC, blok ASC, sku ASC
  `
  let logRows = await sql`
    SELECT * FROM mapping_2d_app.sync_logs ORDER BY id DESC LIMIT 1
  `

  // Auto-bootstrap isolated mapping_2d_app schema on first visit
  if (invRows.length === 0) {
    const synced = await syncMapping2dFromSikuta(sql)
    return {
      ok: true,
      schema: 'mapping_2d_app',
      inventories: synced?.records || [],
      lastSync: synced?.lastSync || null
    }
  }

  return {
    ok: true,
    schema: 'mapping_2d_app',
    inventories: invRows.map((r: any) => ({
      ...r,
      pcs_per_bundle: Number(r.pcs_per_bundle || 0),
      qty_bundles: Number(r.qty_bundles || 0),
      loose_pcs: Number(r.loose_pcs || 0),
      qty_pcs: Number(r.qty_pcs || 0),
      max_stock_pc: Number(r.max_stock_pc || 0),
      total_weight_kg: Number(r.total_weight_kg || 0)
    })),
    lastSync: logRows[0] || null
  }
})
