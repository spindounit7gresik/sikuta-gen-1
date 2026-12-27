import { readBody } from 'h3'
import { sendToAppsScriptNow } from '~/server/utils/gsheetWebhook'

/**
 * Dedicated background relay for Google Apps Script webhook calls.
 * Called asynchronously by the client's sequential queue (`useSheetsQueue`)
 * so user actions (Delete, Transfer, Muat, Penerimaan) return in <300ms
 * while Google Sheets + Kartu Stok updates run reliably in the background
 * without Cloudflare `waitUntil` drops and with 0 bytes of Neon DB usage.
 */
export default defineEventHandler(async (event) => {
  const payload = await readBody(event)
  if (!payload || typeof payload !== 'object' || !payload.action) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Payload sinkronisasi Sheets tidak valid.'
    })
  }

  const result = await sendToAppsScriptNow(event, payload)
  return {
    ok: result.ok,
    skipped: result.skipped || false,
    error: result.error || null
  }
})
