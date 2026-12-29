import { getNeonClient } from '~/server/utils/db'
import { ensureStockOpnameAppSchema } from '~/server/utils/appSchemas'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 500, statusMessage: 'Database Neon belum terhubung.' })
  }

  await ensureStockOpnameAppSchema(sql)
  const id = Number(getRouterParam(event, 'id') || 0)
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID opname tidak valid.' })
  }

  await sql`DELETE FROM stock_opname_app.opname_entries WHERE id = ${id}`
  return { ok: true, deletedId: id }
})
