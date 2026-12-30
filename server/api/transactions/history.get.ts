import { getQuery } from 'h3'
import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { total: 0, page: 1, limit: 200, hasMore: false, transactions: [] }
  }

  const query = getQuery(event)
  const page = Math.max(1, Number(query.page || 1) || 1)
  const limit = Math.min(500, Math.max(30, Number(query.limit || 100) || 100))
  const offset = (page - 1) * limit
  const type = String(query.type || 'ALL').trim().toUpperCase()
  const gudang = String(query.gudang || 'ALL').trim().toUpperCase()
  const rawSearch = String(query.search || '').trim()
  const tokens = rawSearch.split(/\s+/).filter(Boolean).slice(0, 6)

  try {
    // Build dynamic WHERE filters safely via parameterized conditions
    const pGudang = gudang !== 'ALL' ? gudang : ''
    const t1 = tokens[0] ? `%${tokens[0]}%` : ''
    const t2 = tokens[1] ? `%${tokens[1]}%` : ''
    const t3 = tokens[2] ? `%${tokens[2]}%` : ''
    const t4 = tokens[3] ? `%${tokens[3]}%` : ''

    const [countRows, muatanRows] = await Promise.all([
      sql`
        SELECT COUNT(*)::int AS cnt
        FROM public.rekap_muatan
        WHERE (${pGudang} = '' OR UPPER(TRIM(gudang)) = ${pGudang})
          AND (
            ${type} = 'ALL'
            OR (${type} = 'IN' AND COALESCE(masuk, 0) > 0 AND COALESCE(masuk, 0) >= COALESCE(keluar, 0))
            OR (${type} = 'OUT' AND (COALESCE(keluar, 0) > COALESCE(masuk, 0) OR COALESCE(masuk, 0) = 0))
            OR (${type} = 'TRANSFER' AND (keterangan ILIKE '%gudang%' OR keterangan ILIKE '%blok%' OR keterangan ILIKE '%opname%'))
          )
          AND (
            ${t1} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t1}
              OR COALESCE(keterangan, '') ILIKE ${t1}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t1}
              OR COALESCE(petugas, '') ILIKE ${t1}
              OR COALESCE(gudang, '') ILIKE ${t1}
              OR COALESCE(blok, '') ILIKE ${t1}
              OR COALESCE(sloc, '') ILIKE ${t1}
              OR COALESCE(tanggal, '') ILIKE ${t1}
              OR ('gudang ' || COALESCE(gudang, '')) ILIKE ${t1}
              OR ('blok ' || COALESCE(blok, '')) ILIKE ${t1}
            )
          )
          AND (
            ${t2} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t2}
              OR COALESCE(keterangan, '') ILIKE ${t2}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t2}
              OR COALESCE(petugas, '') ILIKE ${t2}
              OR COALESCE(gudang, '') ILIKE ${t2}
              OR COALESCE(blok, '') ILIKE ${t2}
              OR COALESCE(sloc, '') ILIKE ${t2}
              OR COALESCE(tanggal, '') ILIKE ${t2}
              OR ('gudang ' || COALESCE(gudang, '')) ILIKE ${t2}
              OR ('blok ' || COALESCE(blok, '')) ILIKE ${t2}
            )
          )
          AND (
            ${t3} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t3}
              OR COALESCE(keterangan, '') ILIKE ${t3}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t3}
              OR COALESCE(petugas, '') ILIKE ${t3}
              OR COALESCE(gudang, '') ILIKE ${t3}
              OR COALESCE(blok, '') ILIKE ${t3}
              OR COALESCE(sloc, '') ILIKE ${t3}
              OR COALESCE(tanggal, '') ILIKE ${t3}
            )
          )
          AND (
            ${t4} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t4}
              OR COALESCE(keterangan, '') ILIKE ${t4}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t4}
              OR COALESCE(petugas, '') ILIKE ${t4}
              OR COALESCE(gudang, '') ILIKE ${t4}
              OR COALESCE(blok, '') ILIKE ${t4}
              OR COALESCE(sloc, '') ILIKE ${t4}
              OR COALESCE(tanggal, '') ILIKE ${t4}
            )
          )
      `,
      sql`
        SELECT
          id, tanggal, keterangan, masuk, keluar, petugas,
          kode_material, gudang, blok, nomor_dokumen, status, sloc,
          gambar, verifikasi_kasie, tanggal_verifikasi_kasie, komentar_kasie,
          verifikasi_kadep, tanggal_verifikasi_kadep, komentar_kadep,
          timestamp_auto, created_at
        FROM public.rekap_muatan
        WHERE (${pGudang} = '' OR UPPER(TRIM(gudang)) = ${pGudang})
          AND (
            ${type} = 'ALL'
            OR (${type} = 'IN' AND COALESCE(masuk, 0) > 0 AND COALESCE(masuk, 0) >= COALESCE(keluar, 0))
            OR (${type} = 'OUT' AND (COALESCE(keluar, 0) > COALESCE(masuk, 0) OR COALESCE(masuk, 0) = 0))
            OR (${type} = 'TRANSFER' AND (keterangan ILIKE '%gudang%' OR keterangan ILIKE '%blok%' OR keterangan ILIKE '%opname%'))
          )
          AND (
            ${t1} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t1}
              OR COALESCE(keterangan, '') ILIKE ${t1}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t1}
              OR COALESCE(petugas, '') ILIKE ${t1}
              OR COALESCE(gudang, '') ILIKE ${t1}
              OR COALESCE(blok, '') ILIKE ${t1}
              OR COALESCE(sloc, '') ILIKE ${t1}
              OR COALESCE(tanggal, '') ILIKE ${t1}
              OR ('gudang ' || COALESCE(gudang, '')) ILIKE ${t1}
              OR ('blok ' || COALESCE(blok, '')) ILIKE ${t1}
            )
          )
          AND (
            ${t2} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t2}
              OR COALESCE(keterangan, '') ILIKE ${t2}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t2}
              OR COALESCE(petugas, '') ILIKE ${t2}
              OR COALESCE(gudang, '') ILIKE ${t2}
              OR COALESCE(blok, '') ILIKE ${t2}
              OR COALESCE(sloc, '') ILIKE ${t2}
              OR COALESCE(tanggal, '') ILIKE ${t2}
              OR ('gudang ' || COALESCE(gudang, '')) ILIKE ${t2}
              OR ('blok ' || COALESCE(blok, '')) ILIKE ${t2}
            )
          )
          AND (
            ${t3} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t3}
              OR COALESCE(keterangan, '') ILIKE ${t3}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t3}
              OR COALESCE(petugas, '') ILIKE ${t3}
              OR COALESCE(gudang, '') ILIKE ${t3}
              OR COALESCE(blok, '') ILIKE ${t3}
              OR COALESCE(sloc, '') ILIKE ${t3}
              OR COALESCE(tanggal, '') ILIKE ${t3}
            )
          )
          AND (
            ${t4} = '' OR (
              COALESCE(kode_material, '') ILIKE ${t4}
              OR COALESCE(keterangan, '') ILIKE ${t4}
              OR COALESCE(nomor_dokumen, '') ILIKE ${t4}
              OR COALESCE(petugas, '') ILIKE ${t4}
              OR COALESCE(gudang, '') ILIKE ${t4}
              OR COALESCE(blok, '') ILIKE ${t4}
              OR COALESCE(sloc, '') ILIKE ${t4}
              OR COALESCE(tanggal, '') ILIKE ${t4}
            )
          )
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
        LIMIT ${limit}
        OFFSET ${offset}
      `
    ])

    const total = Number(countRows[0]?.cnt || 0)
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

    return {
      total,
      page,
      limit,
      hasMore: offset + transactions.length < total,
      transactions
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mengambil semua data History Stok dari Neon'
    })
  }
})
