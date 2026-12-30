import { getNeonClient } from '~/server/utils/db'
import { ensureSheetsOutboxSchema, verifyOutboxBridgeKey } from '~/server/utils/sheetsOutbox'

/**
 * Called by Google Apps Script (`runDeferredDownstream`) to pull pending
 * Neon -> Google Sheets + Kartu Stok jobs in chronological FIFO order.
 * Skips DDL schema checks on the hot path to minimize Neon Compute usage.
 */
export default defineEventHandler(async (event) => {
  if (!verifyOutboxBridgeKey(event)) {
    throw createError({ statusCode: 401, statusMessage: 'API key outbox tidak valid.' })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: true, jobs: [] }
  }

  let rows: any[] = []
  try {
    rows = await sql`
      SELECT id, action, payload, attempts
      FROM public.sheets_outbox
      WHERE status = 'pending'
      ORDER BY id ASC
      LIMIT 15
    `
  } catch (err: any) {
    // Only bootstrap schema if table truly does not exist yet
    if (String(err?.code || '') === '42P01' || String(err?.message || '').includes('does not exist')) {
      await ensureSheetsOutboxSchema(sql)
      return { ok: true, jobs: [] }
    }
    throw err
  }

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
