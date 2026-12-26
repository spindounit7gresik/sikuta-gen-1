import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { skipped: true }
  }

  const id = decodeURIComponent(getRouterParam(event, 'id') || '')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID item wajib diisi' })
  }

  try {
    await sql`DELETE FROM public.rekap_status_stok WHERE computed_key = ${id}`
    return { deleted: true, id }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menghapus stok di Neon PostgreSQL'
    })
  }
})
