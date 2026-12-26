import { getNeonClient } from '~/server/utils/db'
import { computeNewSlocServer } from '~/server/utils/sikutaSync'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  const config = useRuntimeConfig(event)
  const body = await readBody(event)
  const id = body.id || `${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}-${Math.random().toString(16).slice(2, 10)}`

  const qty = Array.isArray(body.items) ? Number(body.items[0]?.quantity || 0) : Number(body.quantity || 0)
  const gudang = String(body.gudang || 'A').trim().toUpperCase()
  const blok = String(body.blok || 'A1').trim().toUpperCase()
  const sloc = String(body.sloc || '').trim() || computeNewSlocServer(gudang, blok)

  // Extract clean SKU from kode_material (e.g. "PIPA HITAM 1\" MEDIUM H1B08CAY0290-06000" -> "H1B08CAY0290-06000")
  const rawKode = String(body.sku || body.kode_material || '').trim()
  const tokens = rawKode.split(/\s+/)
  const sku = tokens[tokens.length - 1] || rawKode
  const nowStr = new Date().toLocaleString('id-ID')

  // Forward transaction to legacy Google Sheets via Apps Script Web App (dual-write)
  const forwardToGoogleSheets = () => {
    const webhookUrl = (config.gsheetWebhookUrl || process.env.GSHEET_WEBHOOK_URL || '').trim()
    if (!webhookUrl) return

    const payload = {
      key: (config.backupApiKey || process.env.BACKUP_API_KEY || '').trim(),
      id,
      transaction_number: body.transaction_number,
      transaction_type: body.transaction_type,
      kode_material: sku,
      gudang,
      blok,
      sloc,
      quantity: qty,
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
    const isIn = body.transaction_type === 'IN'
    const isOut = body.transaction_type === 'OUT'
    const isTransfer = body.transaction_type === 'TRANSFER'
    const masuk = isIn ? qty : 0
    const keluar = isOut || isTransfer ? qty : 0
    const perubahan = masuk - keluar

    // Auto-save new customer into data_customer if not exists
    const custName = String(body.notes || '').trim()
    if (custName && (isIn || isOut)) {
      const existingCust = await sql`SELECT id FROM public.data_customer WHERE LOWER(customer) = LOWER(${custName}) LIMIT 1`
      if (existingCust.length === 0) {
        await sql`
          INSERT INTO public.data_customer (id, customer)
          VALUES (${`cust-${Date.now().toString(16)}`}, ${custName})
          ON CONFLICT (id) DO NOTHING
        `
      }
    }

    // Record in rekap_muatan
    const rows = await sql`
      INSERT INTO public.rekap_muatan (
        id, tanggal, timestamp_auto, keterangan, masuk, keluar,
        petugas, kode_material, gudang, blok, nomor_dokumen,
        status, perubahan_stok, sloc
      ) VALUES (
        ${id},
        ${body.transaction_date || nowStr},
        ${nowStr},
        ${body.notes || ''},
        ${masuk},
        ${keluar},
        ${body.created_by || ''},
        ${sku},
        ${gudang},
        ${blok},
        ${body.reference_number || '-'},
        ${body.status || 'completed'},
        ${perubahan},
        ${sloc}
      )
      RETURNING *
    `

    // If TRANSFER, also record in helper_pindahblok
    if (isTransfer) {
      await sql`
        INSERT INTO public.helper_pindahblok (
          id, tanggal, timestamp_auto, gudang_asal, blok_asal,
          gudang_penerima, blok_penerima, jumlah, kode_material, petugas, nomor_dokumen
        ) VALUES (
          ${id},
          ${body.transaction_date || nowStr},
          ${nowStr},
          ${body.gudang_asal || gudang},
          ${body.blok_asal || blok},
          ${gudang},
          ${blok},
          ${qty},
          ${sku},
          ${body.created_by || ''},
          ${body.reference_number || '-'}
        )
        ON CONFLICT (id) DO NOTHING
      `
    }

    // Update rekap_status_stok
    const computedKey = `${sku}:${gudang}:${blok}`
    if (isIn) {
      await sql`
        UPDATE public.rekap_status_stok
        SET total_stok = total_stok + ${qty}, updated_at = timezone('utc'::text, now())
        WHERE computed_key = ${computedKey}
      `
    } else if (isOut) {
      await sql`
        UPDATE public.rekap_status_stok
        SET total_stok = total_stok - ${qty}, updated_at = timezone('utc'::text, now())
        WHERE computed_key = ${computedKey}
      `
    } else if (body.transaction_type === 'ADJUSTMENT') {
      await sql`
        UPDATE public.rekap_status_stok
        SET total_stok = ${qty}, updated_at = timezone('utc'::text, now())
        WHERE computed_key = ${computedKey}
      `
    }

    forwardToGoogleSheets()
    return { transaction: rows[0] }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mencatat ke rekap_muatan di Neon PostgreSQL'
    })
  }
})
