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
    const errorCount = Number(r.error_cnt || 0)

    let failedItems: Array<{
      id: number
      action: string
      sku: string
      gudang: string
      blok: string
      notes: string
      lastError: string
      createdAtWib: string
    }> = []

    if (errorCount > 0) {
      const errRows = await sql`
        SELECT
          id,
          action,
          payload->>'kode_material' AS sku,
          payload->>'gudang' AS gudang,
          payload->>'blok' AS blok,
          COALESCE(payload->>'notes', payload->>'keterangan', '') AS notes,
          COALESCE(last_error, 'Gagal mengirim ke Google Sheets') AS last_error,
          created_at
        FROM public.sheets_outbox
        WHERE status = 'error'
        ORDER BY id DESC
        LIMIT 10
      `
      failedItems = errRows.map((er: any) => ({
        id: Number(er.id),
        action: String(er.action || 'TRANSACTION'),
        sku: String(er.sku || '-'),
        gudang: String(er.gudang || '-'),
        blok: String(er.blok || '-'),
        notes: String(er.notes || '-'),
        lastError: String(er.last_error || 'Gagal mengirim ke Google Sheets'),
        createdAtWib: er.created_at ? formatNowWib(new Date(er.created_at)) : '-'
      }))
    }

    return {
      ok: true,
      pendingCount: Number(r.pending_cnt || 0),
      errorCount,
      doneTodayCount: Number(r.done_cnt || 0),
      lastProcessedWib: lastDoneAt ? formatNowWib(lastDoneAt) : null,
      lastError: r.latest_err ? String(r.latest_err) : null,
      failedItems
    }
  } catch {
    return {
      ok: false,
      pendingCount: 0,
      errorCount: 0,
      doneTodayCount: 0,
      lastProcessedWib: null,
      lastError: null,
      failedItems: []
    }
  }
})
