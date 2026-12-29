import { getNeonClient } from '~/server/utils/db'
import { ensureSheetsOutboxSchema } from '~/server/utils/sheetsOutbox'
import { formatNowWib } from '~/utils/dateSort'

/**
 * Unified Database Sync Endpoint (`POST /api/warehouse/sync`).
 * Triggered when user clicks the topbar Sinkron (`↻`) button:
 *  1. Reconciles `public.rekap_status_stok` against `SUM(masuk - keluar)` from `public.rekap_muatan`
 *     so total stock, tonnage, and shortfall in Neon are 100% consistent with transaction history.
 *  2. Auto-retries any failed (`error`) jobs in `public.sheets_outbox` back to `pending`.
 *  3. Returns fresh summary counts for the UI toast & monitor.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return {
      ok: false,
      reconciledRows: 0,
      retriedOutbox: 0,
      pendingOutbox: 0,
      lastProcessedWib: null
    }
  }

  await ensureSheetsOutboxSchema(sql)

  // 1. Reconcile any drifted stock rows in `rekap_status_stok` against `rekap_muatan`
  const reconciled = await sql`
    WITH agg AS (
      SELECT
        (TRIM(kode_material) || ':' || UPPER(TRIM(gudang)) || ':' || UPPER(TRIM(blok))) AS ck,
        COALESCE(SUM(COALESCE(masuk, 0) - COALESCE(keluar, 0)), 0) AS net_stok
      FROM public.rekap_muatan
      GROUP BY 1
    )
    UPDATE public.rekap_status_stok s
    SET
      tonase_kg = ROUND(
        agg.net_stok * CASE
          WHEN s.total_stok > 0 THEN (s.tonase_kg / s.total_stok)
          WHEN s.max_stock_pc > 0 THEN (s.max_stock_kg / s.max_stock_pc)
          ELSE 0
        END,
        1
      ),
      total_stok = agg.net_stok,
      kekurangan_stock_pc = GREATEST(0, s.max_stock_pc - agg.net_stok),
      kekurangan_stock_kg = GREATEST(
        0,
        ROUND(
          s.max_stock_kg - (
            agg.net_stok * CASE
              WHEN s.total_stok > 0 THEN (s.tonase_kg / s.total_stok)
              WHEN s.max_stock_pc > 0 THEN (s.max_stock_kg / s.max_stock_pc)
              ELSE 0
            END
          ),
          1
        )
      ),
      updated_at = timezone('utc'::text, now())
    FROM agg
    WHERE s.computed_key = agg.ck
      AND s.total_stok IS DISTINCT FROM agg.net_stok
    RETURNING s.computed_key
  `

  // 2. Auto-retry any failed outbox jobs so Google Sheets & Kartu Stok catch up automatically
  const retried = await sql`
    UPDATE public.sheets_outbox
    SET status = 'pending', attempts = 0, last_error = NULL
    WHERE status = 'error'
    RETURNING id
  `

  // 3. Read current outbox summary
  const summaryRows = await sql`
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_cnt,
      MAX(processed_at) FILTER (WHERE status = 'done') AS last_done_at
    FROM public.sheets_outbox
  `
  const summary = summaryRows[0] || {}
  const lastDoneAt = summary.last_done_at ? new Date(summary.last_done_at) : null

  return {
    ok: true,
    reconciledRows: reconciled.length,
    retriedOutbox: retried.length,
    pendingOutbox: Number(summary.pending_cnt || 0),
    lastProcessedWib: lastDoneAt ? formatNowWib(lastDoneAt) : null
  }
})
