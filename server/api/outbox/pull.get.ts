import { getNeonClient } from '~/server/utils/db'
import { ensureSheetsOutboxSchema, verifyOutboxBridgeKey } from '~/server/utils/sheetsOutbox'

/**
 * Called every 1 minute by Google Apps Script (`tarikAntreanDariNeon`)
 * to pull pending Neon -> Google Sheets + Kartu Stok jobs in chronological FIFO order.
 */
export default defineEventHandler(async (event) => {
  if (!verifyOutboxBridgeKey(event)) {
    throw createError({ statusCode: 401, statusMessage: 'API key outbox tidak valid.' })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: true, jobs: [] }
  }

  await ensureSheetsOutboxSchema(sql)

  const rows = await sql`
    SELECT id, action, payload, attempts
    FROM public.sheets_outbox
    WHERE status = 'pending'
    ORDER BY id ASC
    LIMIT 15
  `

  return {
    ok: true,
    jobs: rows.map((r: any) => ({
      id: Number(r.id),
      action: String(r.action || 'TRANSACTION'),
      payload: typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
      attempts: Number(r.attempts || 0)
    }))
  }
})
