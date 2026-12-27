import { readBody } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { syncDeltaFromSikutaSheets } from '~/server/utils/sikutaSync'

/**
 * Fast 2-way incremental sync: pulls any new, edited, or deleted rows
 * from Google Sheets (including inputs made from AppSheet lama) into Neon DB.
 * When `forceStok: true` (manual user click on Sync button), also refreshes
 * `rekap_status_stok` & `rekap_opname` so stock totals match Google Sheets 100%.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: false, addedMuatan: 0, deletedMuatan: 0, message: 'DATABASE_URL belum dikonfigurasi' }
  }

  let forceStok = false
  try {
    const body = await readBody(event).catch(() => null)
    forceStok = Boolean(body?.forceStok)
  } catch {}

  try {
    const result = await syncDeltaFromSikutaSheets(sql, { forceStok })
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
