import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { skipped: true }
  }

  const body = await readBody(event)
  const id = body.id || `item-${Date.now()}`

  try {
    const rows = await sql`
      INSERT INTO public.items (
        id, sku, barcode, name, category_id, warehouse_id,
        rack_location, unit, min_stock, max_stock, current_stock,
        unit_cost, status, image_url
      ) VALUES (
        ${id},
        ${body.sku},
        ${body.barcode || null},
        ${body.name},
        ${body.category_id || null},
        ${body.warehouse_id || null},
        ${body.rack_location || null},
        ${body.unit || 'BATANG'},
        ${Number(body.min_stock ?? 5)},
        ${Number(body.max_stock ?? 500)},
        ${Number(body.current_stock ?? 0)},
        ${Number(body.unit_cost ?? 0)},
        ${body.status || 'active'},
        ${body.image_url || null}
      )
      RETURNING *
    `
    return { item: rows[0] }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menambah item ke Neon PostgreSQL'
    })
  }
})
