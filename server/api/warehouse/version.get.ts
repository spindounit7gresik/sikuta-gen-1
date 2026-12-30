import { setResponseHeader } from 'h3'
import { getNeonClient } from '~/server/utils/db'

/**
 * Ultra-lightweight (~100 bytes) change-detection endpoint.
 * Uses fast index-friendly queries + 15s cache header to minimize Neon Compute & Network Transfer.
 */
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=15, s-maxage=15')
  const sql = getNeonClient(event)
  if (!sql) {
    return { v: '' }
  }

  try {
    const [stokRow, muatRow, opnameRow] = await Promise.all([
      sql`SELECT MAX(updated_at) AS max_upd FROM public.rekap_status_stok`,
      sql`SELECT id, created_at FROM public.rekap_muatan ORDER BY created_at DESC LIMIT 1`,
      sql`SELECT MAX(tanggal_opname) AS max_opn FROM public.rekap_opname`
    ])
    const maxUpd = stokRow[0]?.max_upd ? new Date(stokRow[0].max_upd).getTime() : 0
    const lastId = String(muatRow[0]?.id || '')
    const lastCreated = muatRow[0]?.created_at ? new Date(muatRow[0].created_at).getTime() : 0
    const maxOpn = String(opnameRow[0]?.max_opn || '')
    return {
      v: `${maxUpd}:${lastId}:${lastCreated}:${maxOpn}`
    }
  } catch {
    return { v: '' }
  }
})
