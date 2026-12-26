import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { skipped: true }
  }

  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID item wajib diisi' })
  }

  // Only allow external image links (e.g. Google Drive URL); never store raw Base64 image data in Neon
  const rawImageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : ''
  const safeImageUrl = /^https?:\/\//i.test(rawImageUrl) ? rawImageUrl : null

  try {
    const rows = await sql`
      UPDATE public.items
      SET
        sku = COALESCE(${body.sku ?? null}, sku),
        barcode = COALESCE(${body.barcode ?? null}, barcode),
        name = COALESCE(${body.name ?? null}, name),
        category_id = COALESCE(${body.category_id ?? null}, category_id),
        warehouse_id = COALESCE(${body.warehouse_id ?? null}, warehouse_id),
        rack_location = COALESCE(${body.rack_location ?? null}, rack_location),
        unit = COALESCE(${body.unit ?? null}, unit),
        min_stock = COALESCE(${body.min_stock !== undefined ? Number(body.min_stock) : null}, min_stock),
        max_stock = COALESCE(${body.max_stock !== undefined ? Number(body.max_stock) : null}, max_stock),
        current_stock = COALESCE(${body.current_stock !== undefined ? Number(body.current_stock) : null}, current_stock),
        unit_cost = COALESCE(${body.unit_cost !== undefined ? Number(body.unit_cost) : null}, unit_cost),
        status = COALESCE(${body.status ?? null}, status),
        image_url = COALESCE(${safeImageUrl}, image_url),
        updated_at = timezone('utc'::text, now())
      WHERE id = ${id}
      RETURNING *
    `
    return { item: rows[0] || null }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal memperbarui item di Neon PostgreSQL'
    })
  }
})
