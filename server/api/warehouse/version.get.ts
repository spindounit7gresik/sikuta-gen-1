import { getNeonClient } from '~/server/utils/db'

/**
 * Ultra-lightweight (~100 bytes) change-detection endpoint.
 * Lets open browser tabs detect when Neon was updated by Google Sheets callback
 * or another operator, and ONLY re-fetch full data when something actually changed.
 */
export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { v: '' }
  }

  try {
    const [stokRow, muatRow] = await Promise.all([
      sql`SELECT MAX(updated_at) AS max_upd FROM public.rekap_status_stok`,
      sql`SELECT COUNT(*)::int AS cnt, MAX(id) AS max_id FROM public.rekap_muatan`
    ])
    const maxUpd = stokRow[0]?.max_upd ? new Date(stokRow[0].max_upd).getTime() : 0
    const cnt = Number(muatRow[0]?.cnt || 0)
    const maxId = String(muatRow[0]?.max_id || '')
    return {
      v: `${maxUpd}:${cnt}:${maxId}`
    }
  } catch {
    return { v: '' }
  }
})
