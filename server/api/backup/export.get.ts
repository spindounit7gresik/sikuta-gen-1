import { getNeonClient } from '~/server/utils/db'

/**
 * Endpoint khusus untuk Google Apps Script Auto-Backup ke Google Sheets.
 * Dilindungi oleh BACKUP_API_KEY via header `x-backup-key` atau query `?key=...`.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const expectedKey = (config.backupApiKey || process.env.BACKUP_API_KEY || '').trim()
  const query = getQuery(event)
  const providedKey = (getHeader(event, 'x-backup-key') || (query.key as string) || '').trim()

  if (expectedKey && providedKey !== expectedKey) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: backup key tidak valid'
    })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({
      statusCode: 503,
      statusMessage: 'DATABASE_URL belum dikonfigurasi di server'
    })
  }

  try {
    const [items, warehouses, transactions] = await Promise.all([
      sql`
        SELECT
          i.sku,
          i.name,
          c.name AS category_name,
          w.name AS warehouse_name,
          i.rack_location,
          i.current_stock,
          i.min_stock,
          i.unit,
          i.unit_cost,
          i.status,
          i.updated_at
        FROM public.items i
        LEFT JOIN public.categories c ON c.id = i.category_id
        LEFT JOIN public.warehouses w ON w.id = i.warehouse_id
        ORDER BY i.sku ASC
      `,
      sql`SELECT code, name, location, capacity_sqm, pic_name, pic_phone, is_active FROM public.warehouses ORDER BY code ASC`,
      sql`
        SELECT
          transaction_number,
          transaction_type,
          reference_number,
          transaction_date,
          status,
          created_by,
          notes,
          created_at
        FROM public.stock_transactions
        ORDER BY created_at DESC
        LIMIT 500
      `
    ])

    return {
      exported_at: new Date().toISOString(),
      provider: 'neon-postgresql',
      counts: {
        items: items.length,
        warehouses: warehouses.length,
        transactions: transactions.length
      },
      items,
      warehouses,
      transactions
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mengekspor data backup dari Neon'
    })
  }
})
