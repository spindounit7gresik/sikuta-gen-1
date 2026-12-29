import { readBody } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { ensureSheetsOutboxSchema, verifyOutboxBridgeKey } from '~/server/utils/sheetsOutbox'

/**
 * Called by Google Apps Script (`tarikAntreanDariNeon`) after writing jobs
 * to Google Sheets & Kartu Stok Drive.
 * Marks succeeded jobs as 'done' (and prunes old 'done' rows >24h so table stays tiny),
 * and auto-retries transient failures up to 5 attempts.
 */
export default defineEventHandler(async (event) => {
  if (!verifyOutboxBridgeKey(event)) {
    throw createError({ statusCode: 401, statusMessage: 'API key outbox tidak valid.' })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: true, acked: 0 }
  }

  await ensureSheetsOutboxSchema(sql)
  const body = await readBody(event).catch(() => ({}))

  const doneIds: number[] = Array.isArray(body?.doneIds)
    ? body.doneIds.map((n: any) => Number(n)).filter((n: number) => Number.isFinite(n) && n > 0)
    : []

  const failedList: Array<{ id: number; error: string }> = Array.isArray(body?.failed)
    ? body.failed
    : []

  if (doneIds.length > 0) {
    await sql`
      UPDATE public.sheets_outbox
      SET status = 'done', processed_at = timezone('utc'::text, now()), last_error = NULL
      WHERE id = ANY(${doneIds}::bigint[])
    `
    // Keep outbox table super lightweight: prune completed history older than 24 hours
    await sql`
      DELETE FROM public.sheets_outbox
      WHERE status = 'done'
        AND processed_at < timezone('utc'::text, now()) - INTERVAL '24 hours'
    `
  }

  for (const f of failedList) {
    const fid = Number(f?.id)
    if (!Number.isFinite(fid) || fid <= 0) continue
    const errMsg = String(f?.error || 'Apps Script error').slice(0, 400)
    await sql`
      UPDATE public.sheets_outbox
      SET
        attempts = attempts + 1,
        last_error = ${errMsg},
        status = CASE WHEN attempts + 1 >= 5 THEN 'error' ELSE 'pending' END
      WHERE id = ${fid}
    `
  }

  return {
    ok: true,
    acked: doneIds.length,
    retried: failedList.length
  }
})
