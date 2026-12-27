import { getNeonClient } from '~/server/utils/db'
import { syncDeltaFromSikutaSheets } from '~/server/utils/sikutaSync'

/**
 * Fast 2-way incremental sync: pulls any new, edited, or deleted rows
 * from Google Sheets (including inputs made from AppSheet lama) into Neon DB.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: false, addedMuatan: 0, deletedMuatan: 0, message: 'DATABASE_URL belum dikonfigurasi' }
  }

  try {
    const result = await syncDeltaFromSikutaSheets(sql)
    return {
      ok: true,
      ...result
    }
  } catch (err: any) {
    console.error('[sync/sheets] failed:', err)
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menyinkronkan data dari Google Sheets'
    })
  }
})
