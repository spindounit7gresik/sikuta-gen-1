import { getNeonClient } from '~/server/utils/db'
import { ensureSheetsOutboxSchema } from '~/server/utils/sheetsOutbox'
import { formatNowWib } from '~/utils/dateSort'

/**
 * Lightweight status endpoint (~150 bytes) for the Admin Sync dropdown (`▾`) in the topbar.
 * Shows how many items are pending/completed in `public.sheets_outbox`.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return {
      ok: false,
      pendingCount: 0,
      errorCount: 0,
      doneTodayCount: 0,
      lastProcessedWib: null,
      lastError: null
    }
  }

  try {
    await ensureSheetsOutboxSchema(sql)
    const rows = await sql`
      SELECT
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_cnt,
        COUNT(*) FILTER (WHERE status = 'error')::int AS error_cnt,
        COUNT(*) FILTER (WHERE status = 'done')::int AS done_cnt,
        MAX(processed_at) FILTER (WHERE status = 'done') AS last_done_at,
        (SELECT last_error FROM public.sheets_outbox WHERE status = 'error' ORDER BY id DESC LIMIT 1) AS latest_err
      FROM public.sheets_outbox
    `
    const r = rows[0] || {}
    const lastDoneAt = r.last_done_at ? new Date(r.last_done_at) : null

    return {
      ok: true,
      pendingCount: Number(r.pending_cnt || 0),
      errorCount: Number(r.error_cnt || 0),
      doneTodayCount: Number(r.done_cnt || 0),
      lastProcessedWib: lastDoneAt ? formatNowWib(lastDoneAt) : null,
      lastError: r.latest_err ? String(r.latest_err) : null
    }
  } catch {
    return {
      ok: false,
      pendingCount: 0,
      errorCount: 0,
      doneTodayCount: 0,
      lastProcessedWib: null,
      lastError: null
    }
  }
})
