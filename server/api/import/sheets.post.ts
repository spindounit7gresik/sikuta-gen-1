import { getNeonClient } from '~/server/utils/db'
import { fullResetAndSyncFromSikutaSheets } from '~/server/utils/sikutaSync'

/**
 * Endpoint untuk mereset & menyinkronkan penuh database Neon PostgreSQL
 * langsung dari kedua Google Spreadsheets resmi SIKUTA.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 503, statusMessage: 'DATABASE_URL belum dikonfigurasi' })
  }

  try {
    const counts = await fullResetAndSyncFromSikutaSheets(sql)
    return {
      ok: true,
      counts
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal sinkronisasi penuh dari Google Sheets ke Neon'
    })
  }
})
