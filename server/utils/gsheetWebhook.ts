import type { H3Event } from 'h3'

export function registerBackgroundTask(event: H3Event, promise: Promise<any>) {
  const cfCtx = (event?.context?.cloudflare as any)?.context
  if (cfCtx && typeof cfCtx.waitUntil === 'function') {
    cfCtx.waitUntil(promise)
  } else if (typeof (event as any).waitUntil === 'function') {
    (event as any).waitUntil(promise)
  }
}

/**
 * Send a single payload to the Google Apps Script Web App (`GSHEET_WEBHOOK_URL`).
 * Uses native `fetch` with `Content-Type: text/plain;charset=utf-8` and `redirect: 'follow'`
 * which Google Apps Script `doPost(e)` handles reliably across 302 redirects.
 */
export function sendToAppsScriptNow(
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
  const timeout = setTimeout(() => controller.abort(), 50000)

  return fetch(webhookUrl, {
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
      try {
        const parsed = JSON.parse(text)
        if (parsed && parsed.ok === false) {
          console.warn('Apps Script webhook returned ok:false:', parsed.error)
          return { ok: false, error: String(parsed.error || 'Apps Script error') }
        }
        if (parsed && typeof parsed.result === 'string' && parsed.result.includes('NOT_FOUND')) {
          console.warn('Apps Script webhook target not found:', parsed.result)
          return { ok: false, error: parsed.result }
        }
      } catch {
        // Non-JSON response (e.g. HTML login/error page from Apps Script)
        if (text.includes('<!DOCTYPE html') || text.includes('<html')) {
          return { ok: false, error: 'Apps Script mengembalikan halaman HTML (cek izin deploy Anyone)' }
        }
      }
      return { ok: true }
    })
    .catch((err) => {
      clearTimeout(timeout)
      console.warn('Apps Script sync notice:', err?.message || err)
      return { ok: false, error: String(err?.message || err) }
    })
}

/**
 * Fire-and-forget wrapper that registers the Apps Script call with Cloudflare `waitUntil`
 * so the API responds to the user immediately (< 300ms) while Sheets sync finishes cleanly in background.
 */
export function forwardToAppsScript(
  event: H3Event,
  payload: Record<string, any>
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const reqPromise = sendToAppsScriptNow(event, payload)
  registerBackgroundTask(event, reqPromise)
  return reqPromise
}

/**
 * Send multiple payloads sequentially in ONE `waitUntil` background task
 * (e.g., Transfer Blok OUT row followed by IN row) so Apps Script never collides on spreadsheet locks.
 */
export function forwardSequenceToAppsScript(
  event: H3Event,
  payloads: Record<string, any>[]
) {
  const seqPromise = (async () => {
    for (const p of payloads) {
      await sendToAppsScriptNow(event, p)
    }
  })()
  registerBackgroundTask(event, seqPromise)
  return seqPromise
}
