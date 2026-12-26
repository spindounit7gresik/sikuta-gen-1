import { getNeonClient } from '~/server/utils/db'
import { ensureSikutaSchema, fullResetAndSyncFromSikutaSheets } from '~/server/utils/sikutaSync'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { configured: false, items: [], warehouses: [], categories: [], suppliers: [], transactions: [], opnames: [] }
  }

  try {
    // Check if legacy `public.items` table still exists or `public.rekap_status_stok` is missing/empty
    const checkRows = await sql`
      SELECT
        to_regclass('public.items') IS NOT NULL AS has_legacy_items,
        to_regclass('public.rekap_status_stok') IS NOT NULL AS has_sikuta_stok
    `
    const hasLegacy = Boolean(checkRows[0]?.has_legacy_items)
    const hasSikuta = Boolean(checkRows[0]?.has_sikuta_stok)

    let needsBootstrap = hasLegacy || !hasSikuta
    if (!needsBootstrap && hasSikuta) {
      const countRows = await sql`SELECT COUNT(*)::int AS cnt FROM public.rekap_status_stok`
      if (Number(countRows[0]?.cnt || 0) === 0) {
        needsBootstrap = true
      }
    }

    if (needsBootstrap) {
      await fullResetAndSyncFromSikutaSheets(sql)
    } else {
      await ensureSikutaSchema(sql)
    }

    const [gudangRows, stokRows, muatanRows, opnameRows] = await Promise.all([
      sql`SELECT id, gudang FROM public.data_gudang ORDER BY id ASC`,
      sql`SELECT * FROM public.rekap_status_stok ORDER BY total_stok DESC, kode_material ASC`,
      sql`SELECT * FROM public.rekap_muatan ORDER BY created_at DESC, id DESC LIMIT 400`,
      sql`SELECT * FROM public.rekap_opname ORDER BY gudang ASC, blok ASC, kode_material ASC`
    ])

    const warehouses = gudangRows.map((g: any) => ({
      id: g.gudang,
      code: `GD-${g.gudang}`,
      name: `Gudang ${g.gudang}`,
      location: 'Spindo Unit 7 Gresik',
      capacity_sqm: 0,
      is_active: true
    }))

    // Map rekap_status_stok -> InventoryItem for seamless UI compatibility
    const items = stokRows.map((r: any) => {
      const namaPipa = [r.jenis_pipa, r.ukuran, r.kelas].filter(Boolean).join(' ').trim() || r.deskripsi || r.kode_material
      return {
        id: r.computed_key,
        sku: r.kode_material,
        name: namaPipa,
        category_id: r.jenis_pipa || 'PIPA',
        warehouse_id: r.gudang,
        rack_location: `Gudang ${r.gudang} Blok ${r.blok}`,
        gudang: r.gudang,
        blok: r.blok,
        sloc: r.sloc_sap || '',
        jenis_pipa: r.jenis_pipa || '',
        ukuran: r.ukuran || '',
        kelas: r.kelas || '',
        deskripsi: r.deskripsi || '',
        jumlah_bendel: r.jumlah_bendel || '',
        tonase_kg: Number(r.tonase_kg || 0),
        max_stock_kg: Number(r.max_stock_kg || 0),
        tanggal_masuk_tumpukan: r.tanggal_masuk_tumpukan || '',
        status_fifo: r.status_fifo || '',
        hari_penyimpanan: Number(r.hari_penyimpanan || 0) || 0,
        unit: 'PC',
        min_stock: 0,
        max_stock: Number(r.max_stock_pc || 0),
        current_stock: Number(r.total_stok || 0),
        unit_cost: 0,
        status: 'active',
        image_url: r.gambar_terakhir || undefined,
        updated_at: r.updated_at
      }
    })

    // Map rekap_muatan -> StockTransaction for History Stok & History Pipa
    const transactions = muatanRows.map((m: any) => {
      const masuk = Number(m.masuk || 0)
      const keluar = Number(m.keluar || 0)
      const isIn = masuk >= keluar && masuk > 0
      const qty = isIn ? masuk : keluar
      const computedItemKey = `${m.kode_material}:${m.gudang}:${m.blok}`
      return {
        id: m.id,
        transaction_number: m.nomor_dokumen || m.id,
        transaction_type: isIn ? 'IN' : 'OUT',
        source_warehouse_id: m.gudang,
        target_warehouse_id: m.gudang,
        reference_number: m.nomor_dokumen || '-',
        transaction_date: m.tanggal || m.timestamp_auto || '',
        status: m.status || 'completed',
        notes: m.keterangan || '',
        created_by: m.petugas || '',
        created_at: m.tanggal || m.timestamp_auto || m.created_at,
        kode_material: m.kode_material,
        gudang: m.gudang,
        blok: m.blok,
        sloc: m.sloc || '',
        items: [
          {
            id: `${m.id}-line`,
            transaction_id: m.id,
            item_id: computedItemKey,
            quantity: qty,
            unit_cost: 0
          }
        ]
      }
    })

    // Map rekap_opname rows
    const opnames = opnameRows.map((o: any) => ({
      id: o.id,
      sku: o.kode_material,
      gudang: o.gudang,
      blok: o.blok,
      sloc: o.sloc || '',
      jenis: o.jenis || '',
      diameter: o.diameter || '',
      kelas: o.class || '',
      totalStok: Number(o.total_stok || 0),
      tanggalUpdate: o.tanggal_update || '',
      totalOpname: o.total_opname !== null && o.total_opname !== undefined ? Number(o.total_opname) : null,
      tanggalOpname: o.tanggal_opname || '',
      selisih: o.selisih !== null && o.selisih !== undefined ? Number(o.selisih) : null,
      operator: o.operator || ''
    }))

    return {
      configured: true,
      warehouses,
      categories: [],
      suppliers: [],
      items,
      transactions,
      opnames
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal memuat data SIKUTA dari Neon PostgreSQL'
    })
  }
})
