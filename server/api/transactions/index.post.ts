import { getNeonClient } from '~/server/utils/db'
import { computeNewSlocServer } from '~/server/utils/sikutaSync'
import { enqueueSheetsOutbox } from '~/server/utils/sheetsOutbox'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  const body = await readBody(event)
  // Format current WIB (Asia/Jakarta) time identically to SIKUTA Sheets: "27/12/2026 21.40.47"
  const getWibParts = (d = new Date()) => {
    const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000)
    const pad = (n: number) => String(n).padStart(2, '0')
    const dd = pad(wib.getUTCDate())
    const mm = pad(wib.getUTCMonth() + 1)
    const yyyy = wib.getUTCFullYear()
    const hh = pad(wib.getUTCHours())
    const mi = pad(wib.getUTCMinutes())
    const ss = pad(wib.getUTCSeconds())
    return {
      idPrefix: `${yyyy}${mm}${dd}${hh}${mi}${ss}`,
      dateTime: `${dd}/${mm}/${yyyy} ${hh}.${mi}.${ss}`,
      dateOnly: `${dd}/${mm}/${yyyy}`,
      isoFormatted: `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`
    }
  }

  const wib = getWibParts()
  const id = body.id || `${wib.idPrefix}-${Math.random().toString(16).slice(2, 10)}`

  const qty = Array.isArray(body.items) ? Number(body.items[0]?.quantity || 0) : Number(body.quantity || 0)
  const gudang = String(body.gudang || 'A').trim().toUpperCase()
  const blok = String(body.blok || 'A1').trim().toUpperCase()
  const sloc = String(body.sloc || '').trim() || computeNewSlocServer(gudang, blok)

  // Extract clean SKU from kode_material (e.g. "PIPA HITAM 1\" MEDIUM H1B08CAY0290-06000" -> "H1B08CAY0290-06000")
  const rawKode = String(body.sku || body.kode_material || '').trim()
  const tokens = rawKode.split(/\s+/)
  const sku = tokens[tokens.length - 1] || rawKode

  const tanggalStr = String(body.transaction_date || wib.dateTime).trim()
  const tanggalPotong = tanggalStr.match(/^(\d{2}\/\d{2}\/\d{4})/)?.[1] || wib.dateOnly
  const nowStr = wib.dateTime

  // === ATOMIC PAIRED TRANSFER (OUT asal + IN tujuan in 1 fast request + sequential Sheets sync) ===
  if (body.transaction_type === 'TRANSFER_PAIR') {
    const asalGudang = String(body.gudang_asal || gudang).trim().toUpperCase()
    const asalBlok = String(body.blok_asal || blok).trim().toUpperCase()
    const asalSloc = String(body.sloc_asal || '').trim() || computeNewSlocServer(asalGudang, asalBlok)
    const tujuanGudang = gudang
    const tujuanBlok = blok
    const tujuanSloc = sloc

    const idOut = `${wib.idPrefix}-${Math.random().toString(16).slice(2, 10)}`
    const idIn = `${wib.idPrefix}-${Math.random().toString(16).slice(2, 10)}`
    const ketOut = `Ke gudang ${tujuanGudang} blok ${tujuanBlok}`
    const ketIn = `Dari gudang ${asalGudang} blok ${asalBlok}`

    // Send 2 explicit atomic payloads (OUT with exact idOut, IN with exact idIn) to the client background queue.
    // This guarantees BOTH Keluar and Masuk rows are written with exact Neon IDs (even for same-block A1->A1 transfers)
    // and each Apps Script call finishes twice as fast without timeout or lock collisions!
    const outPayload = {
      action: 'TRANSACTION',
      id: idOut,
      transaction_type: 'OUT',
      kode_material: sku,
      gudang: asalGudang,
      blok: asalBlok,
      sloc: asalSloc,
      quantity: qty,
      reference_number: body.reference_number || '-',
      transaction_date: tanggalStr,
      timestamp_auto: nowStr,
      tanggal_potong: tanggalPotong,
      notes: ketOut,
      created_by: body.created_by || ''
    }

    const inPayload = {
      action: 'TRANSACTION',
      id: idIn,
      transaction_type: 'IN',
      kode_material: sku,
      gudang: tujuanGudang,
      blok: tujuanBlok,
      sloc: tujuanSloc,
      quantity: qty,
      reference_number: body.reference_number || '-',
      transaction_date: tanggalStr,
      timestamp_auto: nowStr,
      tanggal_potong: tanggalPotong,
      notes: ketIn,
      created_by: body.created_by || ''
    }

    if (!sql) {
      return { skipped: true, sheetsPayloads: [outPayload, inPayload] }
    }

    try {
      const asalKey = `${sku}:${asalGudang}:${asalBlok}`
      const tujuanKey = `${sku}:${tujuanGudang}:${tujuanBlok}`

      const [outRows, inRows] = await sql.transaction([
        sql`
          INSERT INTO public.rekap_muatan (
            id, tanggal, timestamp_auto, keterangan, masuk, keluar,
            petugas, kode_material, gudang, blok, tanggal_potong, nomor_dokumen,
            status, perubahan_stok, sloc
          ) VALUES (
            ${idOut}, ${tanggalStr}, ${nowStr}, ${ketOut}, 0, ${qty},
            ${body.created_by || ''}, ${sku}, ${asalGudang}, ${asalBlok},
            ${tanggalPotong}, ${body.reference_number || '-'}, 'completed', ${-qty}, ${asalSloc}
          )
          RETURNING *
        `,
        sql`
          INSERT INTO public.rekap_muatan (
            id, tanggal, timestamp_auto, keterangan, masuk, keluar,
            petugas, kode_material, gudang, blok, tanggal_potong, nomor_dokumen,
            status, perubahan_stok, sloc
          ) VALUES (
            ${idIn}, ${tanggalStr}, ${nowStr}, ${ketIn}, ${qty}, 0,
            ${body.created_by || ''}, ${sku}, ${tujuanGudang}, ${tujuanBlok},
            ${tanggalPotong}, ${body.reference_number || '-'}, 'completed', ${qty}, ${tujuanSloc}
          )
          RETURNING *
        `,
        sql`
          UPDATE public.rekap_status_stok
          SET total_stok = total_stok - ${qty}, updated_at = timezone('utc'::text, now())
          WHERE computed_key = ${asalKey}
        `,
        sql`
          UPDATE public.rekap_status_stok
          SET total_stok = total_stok + ${qty}, updated_at = timezone('utc'::text, now())
          WHERE computed_key = ${tujuanKey}
        `
      ])

      await enqueueSheetsOutbox(sql, [outPayload, inPayload], event)
      return { transaction: outRows[0], pairedIn: inRows[0] }
    } catch (err: any) {
      console.error('Neon transfer pair error:', err)
      throw createError({
        statusCode: 500,
        statusMessage: err?.message || 'Gagal mencatat transfer blok ke Neon'
      })
    }
  }

  // Payload for Google Sheets & Kartu Stok (relayed in background by client queue via /api/sheets/push)
  const sheetsPayload = {
    action: 'TRANSACTION',
    id,
    transaction_number: body.transaction_number,
    transaction_type: body.transaction_type,
    kode_material: sku,
    gudang,
    blok,
    sloc,
    gudang_asal: body.gudang_asal || '',
    blok_asal: body.blok_asal || '',
    quantity: qty,
    reference_number: body.reference_number || '',
    transaction_date: tanggalStr,
    timestamp_auto: nowStr,
    tanggal_potong: tanggalPotong,
    notes: body.notes || '',
    created_by: body.created_by || '',
    gambar: body.gambar || ''
  }

  if (!sql) {
    return { skipped: true, sheetsPayload }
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
        petugas, kode_material, gudang, blok, tanggal_potong, nomor_dokumen,
        status, perubahan_stok, sloc
      ) VALUES (
        ${id},
        ${tanggalStr},
        ${nowStr},
        ${body.notes || ''},
        ${masuk},
        ${keluar},
        ${body.created_by || ''},
        ${sku},
        ${gudang},
        ${blok},
        ${tanggalPotong},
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

    await enqueueSheetsOutbox(sql, sheetsPayload, event)
    return { transaction: rows[0] }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mencatat ke rekap_muatan di Neon PostgreSQL'
    })
  }
})
