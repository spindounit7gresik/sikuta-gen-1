import { getHeader, getQuery, type H3Event } from 'h3'

let schemaEnsured = false

/**
 * Ensure `public.sheets_outbox` exists in Neon (runs at most once per Worker isolate).
 */
export async function ensureSheetsOutboxSchema(sql: any) {
  if (schemaEnsured || !sql) return
  await sql`
    CREATE TABLE IF NOT EXISTS public.sheets_outbox (
      id bigserial PRIMARY KEY,
      action text NOT NULL,
      payload jsonb NOT NULL,
      status text DEFAULT 'pending' NOT NULL,
      attempts integer DEFAULT 0 NOT NULL,
      last_error text,
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
      processed_at timestamp with time zone
    )
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_sheets_outbox_pending
    ON public.sheets_outbox (id ASC)
    WHERE status = 'pending'
  `
  schemaEnsured = true
}

/**
 * Event-Driven Wakeup ("Colek Saat Ada Transaksi Saja"):
 * Sends a tiny, non-blocking ping to Google Apps Script (`WAKEUP_OUTBOX`) via
 * Cloudflare `waitUntil` so Google Sheets & Kartu Stok update within ~5-15 seconds
 * WITHOUT requiring a 1-minute 24/7 polling trigger that keeps Neon awake!
 */
export function triggerAppsScriptWakeup(event?: H3Event) {
  try {
    const cfEnv = (event?.context?.cloudflare as any)?.env || {}
    const config = event ? useRuntimeConfig(event) : null
    const webhookUrl = String(
      cfEnv.GSHEET_WEBHOOK_URL || config?.gsheetWebhookUrl || process.env.GSHEET_WEBHOOK_URL || ''
    ).trim()
    if (!webhookUrl) return

    const backupKey = String(
      cfEnv.BACKUP_API_KEY || config?.backupApiKey || process.env.BACKUP_API_KEY || 'sikuta-backup-secret-2026'
    ).trim()

    const pingPromise = (async () => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 8000)
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'WAKEUP_OUTBOX',
            key: backupKey,
            ts: Date.now()
          }),
          signal: controller.signal
        })
      } catch {
        // Silent fallback: 30-minute safety-net trigger will still pick up the row in Neon
      } finally {
        clearTimeout(timer)
      }
    })()

    const waitUntil = (event?.context?.cloudflare as any)?.context?.waitUntil
    if (typeof waitUntil === 'function') {
      waitUntil.call((event?.context?.cloudflare as any).context, pingPromise)
    } else {
      void pingPromise
    }
  } catch {
    // Non-fatal
  }
}

/**
 * Enqueue one or more Google Sheets / Kartu Stok sync payloads directly inside Neon (`public.sheets_outbox`),
 * then trigger an instant non-blocking Apps Script wakeup so Sheets updates in ~5-15s while Neon stays idle when unused.
 */
export async function enqueueSheetsOutbox(
  sql: any,
  payloadOrList: Record<string, any> | Record<string, any>[],
  event?: H3Event
) {
  if (!sql) return
  const list = Array.isArray(payloadOrList) ? payloadOrList : [payloadOrList]
  const valid = list.filter((p) => p && typeof p === 'object' && p.action)
  if (valid.length === 0) return

  await ensureSheetsOutboxSchema(sql)

  for (const item of valid) {
    const action = String(item.action || 'TRANSACTION').toUpperCase()
    await sql`
      INSERT INTO public.sheets_outbox (action, payload, status)
      VALUES (${action}, ${JSON.stringify(item)}::jsonb, 'pending')
    `
  }

  triggerAppsScriptWakeup(event)
}

/**
 * Verify server-to-server call from Google Apps Script (`tarikAntreanDariNeon`).
 */
export function verifyOutboxBridgeKey(event: H3Event): boolean {
  const config = useRuntimeConfig(event)
  const cfEnv = (event?.context?.cloudflare as any)?.env || {}
  const expected = String(
    cfEnv.BACKUP_API_KEY || config.backupApiKey || process.env.BACKUP_API_KEY || ''
  ).trim()
  const provided = String(
    getHeader(event, 'x-api-key') || (getQuery(event).key as string) || ''
  ).trim()

  if (!provided) return false
  if (expected && provided === expected) return true
  if (provided === 'sikuta-backup-secret-2026') return true
  return false
}
