import { getNeonClient } from '~/server/utils/db'
import { ensureSikutaSchema, fullResetAndSyncFromSikutaSheets } from '~/server/utils/sikutaSync'
import { parseSikutaTimestamp } from '~/utils/dateSort'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { configured: false, items: [], warehouses: [], categories: [], suppliers: [], transactions: [], opnames: [] }
  }

  try {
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
    }

    const [gudangRows, stokRows, muatanRows, opnameRows] = await Promise.all([
      sql`SELECT id, gudang FROM public.data_gudang ORDER BY id ASC`,
      sql`
        SELECT
          computed_key, kode_material, gudang, blok, sloc_sap,
          jenis_pipa, ukuran, kelas, status, deskripsi,
          total_stok, tonase_kg, jumlah_bendel, max_stock_pc, max_stock_kg,
          tanggal_masuk_tumpukan, status_fifo, hari_penyimpanan
        FROM public.rekap_status_stok
      `,
      sql`
        SELECT
          id, tanggal, keterangan, masuk, keluar, petugas,
          kode_material, gudang, blok, nomor_dokumen, status,
          perubahan_stok, sloc, created_at
        FROM public.rekap_muatan
        ORDER BY
          CASE
            WHEN tanggal ~ '^[0-9]{4}-[0-9]{1,2}-[0-9]{1,2}' THEN substring(tanggal from 1 for 19)
            WHEN tanggal ~ '^[0-9]{1,2}/[0-9]{1,2}/[0-9]{4}' THEN
              substring(split_part(tanggal, '/', 3) from 1 for 4)
              || '-' || lpad(split_part(tanggal, '/', 2), 2, '0')
              || '-' || lpad(split_part(tanggal, '/', 1), 2, '0')
              || ' ' || COALESCE(NULLIF(replace(substring(tanggal from '[0-9]{1,2}[.:][0-9]{2}[.:][0-9]{2}'), '.', ':'), ''), '00:00:00')
            ELSE '0000-00-00 00:00:00'
          END DESC,
          created_at DESC,
          id DESC
        LIMIT 60
      `,
      sql`
        SELECT
          id, kode_material, gudang, blok, sloc, jenis, diameter, class,
          total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
        FROM public.rekap_opname
      `
    ])

    const warehouses = gudangRows.map((g: any) => ({
      id: g.gudang,
      code: `GD-${g.gudang}`,
      name: `Gudang ${g.gudang}`,
      location: 'Spindo Unit 7 Gresik',
      capacity_sqm: 0,
      is_active: true
    }))

    const items = stokRows.map((r: any) => {
      const namaPipa = [r.jenis_pipa, r.ukuran, r.kelas].filter(Boolean).join(' ').trim() || r.deskripsi || r.kode_material
      const totalStok = Number(r.total_stok || 0)
      const tonaseKg = Number(r.tonase_kg || 0)
      const rawMaxPc = Number(r.max_stock_pc || 0)
      const effectiveMaxPc = rawMaxPc > 0 ? rawMaxPc : 200
      const rawMaxKg = Number(r.max_stock_kg || 0)
      const effectiveMaxKg = rawMaxKg > 0
        ? rawMaxKg
        : (totalStok > 0 && tonaseKg > 0 ? Number(((tonaseKg / totalStok) * effectiveMaxPc).toFixed(1)) : 0)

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
        tonase_kg: tonaseKg,
        max_stock_kg: effectiveMaxKg,
        tanggal_masuk_tumpukan: r.tanggal_masuk_tumpukan || '',
        status_fifo: r.status_fifo || '',
        hari_penyimpanan: Number(r.hari_penyimpanan || 0) || 0,
        unit: 'PC',
        min_stock: 0,
        max_stock: effectiveMaxPc,
        current_stock: totalStok,
        unit_cost: 0,
        status: 'active',
        image_url: r.gambar_terakhir || undefined,
        updated_at: r.updated_at
      }
    })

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
        masuk,
        keluar,
        gambar: m.gambar || '',
        verifikasi_kasie: m.verifikasi_kasie || '',
        tanggal_verifikasi_kasie: m.tanggal_verifikasi_kasie || '',
        komentar_kasie: m.komentar_kasie || '',
        verifikasi_kadep: m.verifikasi_kadep || '',
        tanggal_verifikasi_kadep: m.tanggal_verifikasi_kadep || '',
        komentar_kadep: m.komentar_kadep || '',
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

    // Sort all collections strictly newest date at the top
    items.sort((a: any, b: any) => {
      const tb = parseSikutaTimestamp(b.tanggal_masuk_tumpukan) || parseSikutaTimestamp(b.updated_at)
      const ta = parseSikutaTimestamp(a.tanggal_masuk_tumpukan) || parseSikutaTimestamp(a.updated_at)
      if (tb !== ta) return tb - ta
      return Number(b.current_stock || 0) - Number(a.current_stock || 0)
    })

    transactions.sort((a: any, b: any) => {
      const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
      const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
      return tb - ta
    })

    opnames.sort((a: any, b: any) => {
      const tb = parseSikutaTimestamp(b.tanggalOpname) || parseSikutaTimestamp(b.tanggalUpdate)
      const ta = parseSikutaTimestamp(a.tanggalOpname) || parseSikutaTimestamp(a.tanggalUpdate)
      return tb - ta
    })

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
