import { getQuery } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { parseSikutaTimestamp } from '~/utils/dateSort'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { transactions: [] }
  }

  const query = getQuery(event)
  const sku = String(query.sku || '').trim()
  const gudang = String(query.gudang || '').trim().toUpperCase()
  const blok = String(query.blok || '').trim().toUpperCase()

  if (!sku) {
    return { transactions: [] }
  }

  try {
    let rows: any[] = []

    if (gudang && blok) {
      rows = await sql`
        SELECT * FROM public.rekap_muatan
        WHERE UPPER(TRIM(kode_material)) = UPPER(TRIM(${sku}))
          AND UPPER(TRIM(gudang)) = ${gudang}
          AND UPPER(TRIM(blok)) = ${blok}
      `
    } else if (gudang) {
      rows = await sql`
        SELECT * FROM public.rekap_muatan
        WHERE UPPER(TRIM(kode_material)) = UPPER(TRIM(${sku}))
          AND UPPER(TRIM(gudang)) = ${gudang}
      `
    } else {
      rows = await sql`
        SELECT * FROM public.rekap_muatan
        WHERE UPPER(TRIM(kode_material)) = UPPER(TRIM(${sku}))
      `
    }

    const transactions = rows.map((m: any) => {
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
        created_at: m.timestamp_auto || m.created_at || m.tanggal,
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

    // Sort strictly by timestamp (newest first, with ID tie-breaker for same-second precision)
    transactions.sort((a: any, b: any) => {
      const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
      const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
      if (tb !== ta) return tb - ta
      return String(b.id || '').localeCompare(String(a.id || ''))
    })

    return {
      total: transactions.length,
      transactions
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal memuat riwayat lengkap pipa dari Neon'
    })
  }
})
