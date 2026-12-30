import { getRouterParam } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { enqueueSheetsOutbox } from '~/server/utils/sheetsOutbox'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 503, statusMessage: 'Database Neon belum terhubung.' })
  }

  const id = decodeURIComponent(String(getRouterParam(event, 'id') || '')).trim()
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID transaksi tidak valid.' })
  }

  try {
    const existingRows = await sql`SELECT * FROM public.rekap_muatan WHERE id = ${id} LIMIT 1`
    if (existingRows.length === 0) {
      throw createError({ statusCode: 404, statusMessage: 'Transaksi tidak ditemukan.' })
    }

    const prev = existingRows[0]
    const prevDelta = Number(prev.masuk || 0) - Number(prev.keluar || 0)
    const prevKey = `${prev.kode_material}:${prev.gudang}:${prev.blok}`

    await sql`DELETE FROM public.rekap_muatan WHERE id = ${id}`

    if (prevDelta !== 0) {
      await sql`
        UPDATE public.rekap_status_stok
        SET total_stok = GREATEST(0, COALESCE(total_stok, 0) - ${prevDelta}), updated_at = NOW()
        WHERE computed_key = ${prevKey}
      `
    }

    // Queue deletion in server-side Neon outbox (`public.sheets_outbox`) — pulled automatically by Apps Script
    await enqueueSheetsOutbox(sql, {
      action: 'DELETE_TRANSACTION',
      id
    }, event)

    return {
      ok: true,
      id
    }
  } catch (err: any) {
    if (err?.statusCode) throw err
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menghapus transaksi dari Neon.'
    })
  }
})
