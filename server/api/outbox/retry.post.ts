import { getNeonClient } from '~/server/utils/db'
import { ensureSheetsOutboxSchema } from '~/server/utils/sheetsOutbox'

/**
 * Admin action inside topbar `▾` menu: resets any 'error' jobs back to 'pending'
 * so the 1-minute Apps Script worker picks them up again automatically.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) return { ok: false, resetCount: 0 }

  await ensureSheetsOutboxSchema(sql)
  const res = await sql`
    UPDATE public.sheets_outbox
    SET status = 'pending', attempts = 0, last_error = NULL
    WHERE status = 'error'
    RETURNING id
  `
  return {
    ok: true,
    resetCount: res.length
  }
})
