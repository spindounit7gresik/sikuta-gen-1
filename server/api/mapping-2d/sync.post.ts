import { getNeonClient } from '~/server/utils/db'
import { syncMapping2dFromSikuta } from './map.get'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 500, statusMessage: 'Database Neon belum terhubung.' })
  }

  const res = await syncMapping2dFromSikuta(sql)
  return {
    ok: true,
    schema: 'mapping_2d_app',
    count: res?.records?.length || 0,
    lastSync: res?.lastSync || null
  }
})
