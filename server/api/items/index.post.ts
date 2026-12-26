import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { skipped: true }
  }

  const body = await readBody(event)
  const id = body.id || `item-${Date.now()}`
  const warehouseId = body.warehouse_id ? String(body.warehouse_id).trim() : null
  const categoryId = body.category_id ? String(body.category_id).trim() : null
  // Only store external image links (e.g. Google Drive URL); never store raw Base64 image data in Neon
  const rawImageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : ''
  const safeImageUrl = /^https?:\/\//i.test(rawImageUrl) ? rawImageUrl : null

  try {
    if (warehouseId) {
      await sql`
        INSERT INTO public.warehouses (id, code, name, location)
        VALUES (${warehouseId}, ${warehouseId.toUpperCase()}, ${`Gudang ${body.gudang || warehouseId}`}, ${'Spindo Unit 7 Gresik'})
        ON CONFLICT (id) DO NOTHING
      `
    }

    if (categoryId) {
      await sql`
        INSERT INTO public.categories (id, code, name)
        VALUES (${categoryId}, ${categoryId.toUpperCase()}, ${body.jenis_pipa || 'Material Pipa'})
        ON CONFLICT (id) DO NOTHING
      `
    }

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
        ${categoryId},
        ${warehouseId},
        ${body.rack_location || (body.gudang && body.blok ? `Gudang ${body.gudang} Blok ${body.blok}` : null)},
        ${body.unit || 'PC'},
        ${Number(body.min_stock ?? 5)},
        ${Number(body.max_stock ?? 500)},
        ${Number(body.current_stock ?? 0)},
        ${Number(body.unit_cost ?? 0)},
        ${body.status || 'active'},
        ${safeImageUrl}
      )
      ON CONFLICT (sku) DO UPDATE SET
        name = EXCLUDED.name,
        category_id = COALESCE(EXCLUDED.category_id, public.items.category_id),
        warehouse_id = COALESCE(EXCLUDED.warehouse_id, public.items.warehouse_id),
        rack_location = COALESCE(EXCLUDED.rack_location, public.items.rack_location),
        unit = EXCLUDED.unit,
        current_stock = EXCLUDED.current_stock,
        updated_at = timezone('utc'::text, now())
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
