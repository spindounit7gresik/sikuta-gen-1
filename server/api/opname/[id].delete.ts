import { getRouterParam } from 'h3'
import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 503, statusMessage: 'Database Neon belum terhubung.' })
  }

  const id = decodeURIComponent(String(getRouterParam(event, 'id') || '')).trim()
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID opname tidak valid.' })
  }

  try {
    await sql`DELETE FROM public.rekap_opname WHERE id = ${id}`
    return { ok: true, id }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menghapus data opname dari Neon.'
    })
  }
})
