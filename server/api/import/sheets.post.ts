import { getNeonClient } from '~/server/utils/db'

/**
 * Endpoint untuk menerima duplikasi data awal dari Google Sheets (via Apps Script) ke Neon PostgreSQL.
 * Dilindungi oleh BACKUP_API_KEY via header `x-backup-key`.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const expectedKey = (config.backupApiKey || process.env.BACKUP_API_KEY || '').trim()
  const providedKey = (getHeader(event, 'x-backup-key') || '').trim()

  if (expectedKey && providedKey !== expectedKey) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized: backup key tidak valid' })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 503, statusMessage: 'DATABASE_URL belum dikonfigurasi' })
  }

  const body = await readBody(event)
  let importedItems = 0
  let importedTransactions = 0

  try {
    if (Array.isArray(body.items)) {
      for (const item of body.items) {
        if (!item.sku || !item.name) continue
        const id = item.id || `item-${item.sku}`
        await sql`
          INSERT INTO public.items (
            id, sku, name, rack_location, unit, min_stock, max_stock, current_stock, unit_cost, status
          ) VALUES (
            ${id},
            ${String(item.sku).trim()},
            ${String(item.name).trim()},
            ${item.rack_location || null},
            ${item.unit || 'PC'},
            ${Number(item.min_stock ?? 50)},
            ${Number(item.max_stock ?? 0)},
            ${Number(item.current_stock ?? 0)},
            ${Number(item.unit_cost ?? 0)},
            'active'
          )
          ON CONFLICT (sku) DO UPDATE SET
            name = EXCLUDED.name,
            rack_location = COALESCE(EXCLUDED.rack_location, public.items.rack_location),
            current_stock = EXCLUDED.current_stock,
            updated_at = timezone('utc'::text, now())
        `
        importedItems++
      }
    }

    if (Array.isArray(body.transactions)) {
      for (const trx of body.transactions) {
        if (!trx.transaction_number) continue
        const id = trx.id || `trx-${trx.transaction_number}`
        await sql`
          INSERT INTO public.stock_transactions (
            id, transaction_number, transaction_type, reference_number, transaction_date, status, notes, created_by
          ) VALUES (
            ${id},
            ${String(trx.transaction_number).trim()},
            ${trx.transaction_type || 'IN'},
            ${trx.reference_number || null},
            ${trx.transaction_date || new Date().toISOString().slice(0, 10)},
            'completed',
            ${trx.notes || null},
            ${trx.created_by || null}
          )
          ON CONFLICT (transaction_number) DO NOTHING
        `
        importedTransactions++
      }
    }

    return {
      success: true,
      imported: {
        items: importedItems,
        transactions: importedTransactions
      }
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mengimpor data dari Google Sheets'
    })
  }
})
