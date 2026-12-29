import { readBody } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { syncDeltaFromSikutaSheets } from '~/server/utils/sikutaSync'
import { ensureSheetsOutboxSchema } from '~/server/utils/sheetsOutbox'
import { getSessionUser } from '~/server/utils/auth'

/**
 * 1-Way Single Source of Truth Mode:
 * - Automatic reverse callbacks from Google Sheets (`apps-script-onChange`) are ignored
 *   so stale Google Sheets state NEVER overwrites Neon or brings deleted rows back!
 * - Only explicit Admin Cut-Off pulls (`manualCutoff: true` from authenticated session)
 *   pull Google Sheets into Neon and reset stale pending outbox items.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}))
  const manualCutoff = Boolean(body?.manualCutoff)

  if (!manualCutoff) {
    return {
      ok: true,
      skipped: true,
      mode: 'one-way-neon-primary',
      addedMuatan: 0,
      updatedMuatan: 0,
      deletedMuatan: 0
    }
  }

  const user = await getSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Hanya Admin terautentikasi yang dapat menjalankan Cut-Off dari Google Sheets.' })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: false, addedMuatan: 0, deletedMuatan: 0, message: 'DATABASE_URL belum dikonfigurasi' }
  }

  try {
    await ensureSheetsOutboxSchema(sql)
    const result = await syncDeltaFromSikutaSheets(sql, { forceStok: true })
    return {
      ok: true,
      ...result
    }
  } catch (err: any) {
    console.error('[sync/sheets] cutoff failed:', err)
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menyamakan data awal dari Google Sheets'
    })
  }
})
