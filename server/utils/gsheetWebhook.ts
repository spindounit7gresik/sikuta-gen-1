import type { H3Event } from 'h3'

/**
 * Forward write events (Penerimaan, Pengiriman/Muat, Transfer Blok, Edit, Verifikasi, Delete, Opname)
 * asynchronously to the Google Apps Script Web App (`GSHEET_WEBHOOK_URL`) so Google Sheets & Kartu Stok
 * stay automatically in sync with Neon PostgreSQL without slowing down the user.
 */
export function forwardToAppsScript(event: H3Event, payload: Record<string, any>) {
  const config = useRuntimeConfig(event)
  const cfEnv = (event?.context?.cloudflare as any)?.env || {}

  const webhookUrl = String(
    cfEnv.GSHEET_WEBHOOK_URL || config.gsheetWebhookUrl || process.env.GSHEET_WEBHOOK_URL || ''
  ).trim()

  if (!webhookUrl) return

  const key = String(
    cfEnv.BACKUP_API_KEY || config.backupApiKey || process.env.BACKUP_API_KEY || ''
  ).trim()

  const reqPromise = $fetch(webhookUrl, {
    method: 'POST',
    body: {
      key,
      ...payload
    }
  }).catch((err) => {
    console.warn('Apps Script sync notice:', err?.message || err)
  })

  // Keep Cloudflare Pages worker alive briefly until the webhook completes
  const cfCtx = (event?.context?.cloudflare as any)?.context
  if (cfCtx && typeof cfCtx.waitUntil === 'function') {
    cfCtx.waitUntil(reqPromise)
  } else if (typeof (event as any).waitUntil === 'function') {
    (event as any).waitUntil(reqPromise)
  }
}
