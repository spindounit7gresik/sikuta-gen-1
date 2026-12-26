import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  const config = useRuntimeConfig(event)
  const body = await readBody(event)
  const id = body.id || `trx-${Date.now()}`

  // Helper to sync new transaction row to legacy Google Sheets via Apps Script Web App
  const forwardToGoogleSheets = () => {
    const webhookUrl = (config.gsheetWebhookUrl || process.env.GSHEET_WEBHOOK_URL || '').trim()
    if (!webhookUrl) return

    const payload = {
      key: (config.backupApiKey || process.env.BACKUP_API_KEY || '').trim(),
      id,
      transaction_number: body.transaction_number,
      transaction_type: body.transaction_type,
      kode_material: body.kode_material || '',
      gudang: body.gudang || '',
      blok: body.blok || '',
      sloc: body.sloc || '',
      quantity: Array.isArray(body.items) ? Number(body.items[0]?.quantity || 0) : 0,
      reference_number: body.reference_number || '',
      transaction_date: body.transaction_date || new Date().toISOString().slice(0, 10),
      notes: body.notes || '',
      created_by: body.created_by || ''
    }

    const reqPromise = $fetch(webhookUrl, {
      method: 'POST',
      body: payload
    }).catch((err) => {
      console.warn('Google Sheets dual-write notice:', err?.message || err)
    })

    if (typeof (event as any).waitUntil === 'function') {
      (event as any).waitUntil(reqPromise)
    }
  }

  if (!sql) {
    forwardToGoogleSheets()
    return { skipped: true }
  }

  try {
    const srcWh = body.source_warehouse_id ? String(body.source_warehouse_id).trim() : null
    const tgtWh = body.target_warehouse_id ? String(body.target_warehouse_id).trim() : null

    for (const whId of [srcWh, tgtWh]) {
      if (whId) {
        await sql`
          INSERT INTO public.warehouses (id, code, name, location)
          VALUES (${whId}, ${whId.toUpperCase()}, ${`Gudang ${body.gudang || whId}`}, ${'Spindo Unit 7 Gresik'})
          ON CONFLICT (id) DO NOTHING
        `
      }
    }

    const rows = await sql`
      INSERT INTO public.stock_transactions (
        id, transaction_number, transaction_type,
        source_warehouse_id, target_warehouse_id, supplier_id,
        reference_number, transaction_date, status, notes, created_by
      ) VALUES (
        ${id},
        ${body.transaction_number},
        ${body.transaction_type},
        ${srcWh},
        ${tgtWh},
        ${null},
        ${body.reference_number || null},
        ${body.transaction_date || new Date().toISOString().slice(0, 10)},
        ${body.status || 'completed'},
        ${body.notes || null},
        ${body.created_by || null}
      )
      RETURNING *
    `

    if (Array.isArray(body.items) && body.items.length > 0) {
      for (const line of body.items) {
        const lineId = `trxi-${Date.now()}-${Math.floor(Math.random() * 1000)}`
        const qty = Number(line.quantity || 0)

        await sql`
          INSERT INTO public.stock_transaction_items (id, transaction_id, item_id, quantity, unit_cost, notes)
          VALUES (${lineId}, ${id}, ${line.item_id}, ${qty}, ${Number(line.unit_cost || 0)}, ${line.notes || null})
        `

        if (body.transaction_type === 'IN') {
          await sql`
            UPDATE public.items
            SET current_stock = current_stock + ${qty}, updated_at = timezone('utc'::text, now())
            WHERE id = ${line.item_id}
          `
        } else if (body.transaction_type === 'OUT') {
          await sql`
            UPDATE public.items
            SET current_stock = GREATEST(0, current_stock - ${qty}), updated_at = timezone('utc'::text, now())
            WHERE id = ${line.item_id}
          `
        } else if (body.transaction_type === 'ADJUSTMENT') {
          await sql`
            UPDATE public.items
            SET current_stock = ${qty}, updated_at = timezone('utc'::text, now())
            WHERE id = ${line.item_id}
          `
        }
      }
    }

    forwardToGoogleSheets()
    return { transaction: rows[0] }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mencatat transaksi ke Neon PostgreSQL'
    })
  }
})
