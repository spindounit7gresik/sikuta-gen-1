import type { H3Event } from 'h3'

/**
 * Forward write events (Penerimaan, Pengiriman/Muat, Transfer Blok, Edit, Verifikasi, Delete, Opname)
 * to the Google Apps Script Web App (`GSHEET_WEBHOOK_URL`) so Google Sheets & Kartu Stok
 * stay automatically in sync with Neon PostgreSQL.
 *
 * Returns a Promise so callers can `await` it cleanly (preventing Cloudflare Workers from killing
 * un-awaited background fetches) while also registering `waitUntil` for fire-and-forget callers.
 */
export function forwardToAppsScript(
  event: H3Event,
  payload: Record<string, any>
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const config = useRuntimeConfig(event)
  const cfEnv = (event?.context?.cloudflare as any)?.env || {}

  const webhookUrl = String(
    cfEnv.GSHEET_WEBHOOK_URL || config.gsheetWebhookUrl || process.env.GSHEET_WEBHOOK_URL || ''
  ).trim()

  if (!webhookUrl) {
    return Promise.resolve({ ok: false, skipped: true, error: 'GSHEET_WEBHOOK_URL not configured' })
  }

  const key = String(
    cfEnv.BACKUP_API_KEY || config.backupApiKey || process.env.BACKUP_API_KEY || ''
  ).trim()

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)

  const reqPromise = fetch(webhookUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify({
      key,
      ...payload
    }),
    signal: controller.signal
  })
    .then(async (res) => {
      clearTimeout(timeout)
      const text = await res.text().catch(() => '')
      if (!res.ok) {
        console.warn('Apps Script webhook HTTP error:', res.status, text.slice(0, 200))
        return { ok: false, error: `HTTP ${res.status}` }
      }
      return { ok: true }
    })
    .catch((err) => {
      clearTimeout(timeout)
      console.warn('Apps Script sync notice:', err?.message || err)
      return { ok: false, error: String(err?.message || err) }
    })

  // Also register waitUntil so fire-and-forget callers stay alive on Cloudflare Pages Workers
  const cfCtx = (event?.context?.cloudflare as any)?.context
  if (cfCtx && typeof cfCtx.waitUntil === 'function') {
    cfCtx.waitUntil(reqPromise)
  } else if (typeof (event as any).waitUntil === 'function') {
    (event as any).waitUntil(reqPromise)
  }

  return reqPromise
}
