import { getNeonClient } from '~/server/utils/db'
import { ensureStockOpnameAppSchema } from '~/server/utils/appSchemas'
import { enqueueSheetsOutbox } from '~/server/utils/sheetsOutbox'
import { formatNowWib } from '~/utils/dateSort'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 500, statusMessage: 'Database Neon belum terhubung.' })
  }

  await ensureStockOpnameAppSchema(sql)
  const body = await readBody<any>(event)

  const gudang = String(body?.gudang || 'A').trim().toUpperCase()
  const blok = String(body?.blok || 'A1').trim().toUpperCase()
  const sloc = String(body?.sloc || '').trim().toUpperCase()
  const sku = String(body?.sku || '').trim()
  const sizeLabel = String(body?.size_label || '').trim()
  const pcsPerBundle = Math.max(1, Number(body?.pcs_per_bundle || 1))
  const gradeCode = String(body?.grade_code || 'G-B').trim()
  const className = String(body?.class_name || '').trim()
  const categoryName = String(body?.category_name || 'PIPA HITAM').trim()
  const bdlPerRow = Math.max(0, Number(body?.bdl_per_row || 0))
  const rowCount = Math.max(0, Number(body?.row_count || 0))
  const adjustBundles = Number(body?.adjust_bundles || 0)
  const totalBundles = Math.max(0, bdlPerRow * rowCount + adjustBundles)
  const loosePcs = Math.max(0, Number(body?.loose_pcs || 0))
  const totalPcs = totalBundles * pcsPerBundle + loosePcs
  const petugasName = String(body?.petugas_name || 'Operator').trim()

  const nowWib = new Date(Date.now() + 7 * 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  const inputDate = String(body?.input_date || `${nowWib.getUTCFullYear()}-${pad(nowWib.getUTCMonth() + 1)}-${pad(nowWib.getUTCDate())}`).trim()
  const nowStr = formatNowWib()

  let savedEntry: any = null

  if (body?.id) {
    const updated = await sql`
      UPDATE stock_opname_app.opname_entries
      SET
        sku = ${sku},
        size_label = ${sizeLabel},
        pcs_per_bundle = ${pcsPerBundle},
        grade_code = ${gradeCode},
        class_name = ${className},
        category_name = ${categoryName},
        bdl_per_row = ${bdlPerRow},
        row_count = ${rowCount},
        adjust_bundles = ${adjustBundles},
        total_bundles = ${totalBundles},
        loose_pcs = ${loosePcs},
        total_pcs = ${totalPcs},
        petugas_name = ${petugasName},
        updated_at = timezone('utc'::text, now())
      WHERE id = ${Number(body.id)}
      RETURNING *
    `
    savedEntry = updated[0] || null
  } else {
    const inserted = await sql`
      INSERT INTO stock_opname_app.opname_entries (
        gudang, blok, sloc, sku, size_label, pcs_per_bundle,
        grade_code, class_name, category_name,
        bdl_per_row, row_count, adjust_bundles, total_bundles, loose_pcs, total_pcs,
        petugas_name, input_date
      ) VALUES (
        ${gudang}, ${blok}, ${sloc}, ${sku}, ${sizeLabel}, ${pcsPerBundle},
        ${gradeCode}, ${className}, ${categoryName},
        ${bdlPerRow}, ${rowCount}, ${adjustBundles}, ${totalBundles}, ${loosePcs}, ${totalPcs},
        ${petugasName}, ${inputDate}
      )
      RETURNING *
    `
    savedEntry = inserted[0] || null
  }

  // =========================================================================
  // SINKRON OTOMATIS KE NEON SIKUTA GEN 1 (public.rekap_opname + sheets_outbox)
  // =========================================================================
  let sikutaOpname: any = null
  try {
    if (sku) {
      // Hitung total fisik hari ini untuk (gudang, blok, sku) di stock_opname_app
      const sumRows = await sql`
        SELECT COALESCE(SUM(total_pcs), 0)::int AS total_fisik
        FROM stock_opname_app.opname_entries
        WHERE UPPER(gudang) = ${gudang}
          AND UPPER(blok) = ${blok}
          AND sku = ${sku}
          AND input_date = ${inputDate}
      `
      const totalOpname = Number(sumRows[0]?.total_fisik ?? totalPcs)

      // Ambil stok sistem terbaru dari public.rekap_status_stok
      const stokRows = await sql`
        SELECT total_stok, sloc_sap, jenis_pipa, ukuran, kelas
        FROM public.rekap_status_stok
        WHERE kode_material = ${sku}
          AND UPPER(gudang) = ${gudang}
          AND UPPER(blok) = ${blok}
        LIMIT 1
      `
      const totalStok = Number(stokRows[0]?.total_stok ?? 0)
      const selisih = totalOpname - totalStok
      const resolvedSloc = String(stokRows[0]?.sloc_sap || sloc || '')
      const resolvedJenis = String(stokRows[0]?.jenis_pipa || categoryName || '')
      const resolvedDiameter = String(stokRows[0]?.ukuran || sizeLabel || '')
      const resolvedClass = String(stokRows[0]?.kelas || className || '')

      // Cek apakah baris (kode_material, gudang, blok) sudah ada di public.rekap_opname
      const existing = await sql`
        SELECT id
        FROM public.rekap_opname
        WHERE kode_material = ${sku}
          AND UPPER(gudang) = ${gudang}
          AND UPPER(blok) = ${blok}
        LIMIT 1
      `

      if (existing[0]?.id) {
        const upd = await sql`
          UPDATE public.rekap_opname
          SET
            total_stok = ${totalStok},
            total_opname = ${totalOpname},
            tanggal_opname = ${nowStr},
            selisih = ${selisih},
            operator = ${petugasName}
          WHERE id = ${existing[0].id}
          RETURNING *
        `
        sikutaOpname = upd[0] || null
      } else {
        const newId = `${sku}-${gudang}-${blok}`
        const ins = await sql`
          INSERT INTO public.rekap_opname (
            id, kode_material, gudang, blok, sloc, jenis, diameter, class,
            total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
          ) VALUES (
            ${newId}, ${sku}, ${gudang}, ${blok}, ${resolvedSloc}, ${resolvedJenis},
            ${resolvedDiameter}, ${resolvedClass}, ${totalStok}, ${nowStr},
            ${totalOpname}, ${nowStr}, ${selisih}, ${petugasName}
          )
          ON CONFLICT (id) DO UPDATE SET
            total_stok = EXCLUDED.total_stok,
            total_opname = EXCLUDED.total_opname,
            tanggal_opname = EXCLUDED.tanggal_opname,
            selisih = EXCLUDED.selisih,
            operator = EXCLUDED.operator
          RETURNING *
        `
        sikutaOpname = ins[0] || null
      }

      if (sikutaOpname) {
        await enqueueSheetsOutbox(sql, {
          action: 'OPNAME',
          id: sikutaOpname.id,
          sku: sikutaOpname.kode_material,
          gudang,
          blok,
          totalStok,
          totalOpname,
          tanggalOpname: nowStr,
          operator: petugasName
        }, event)
      }
    } else if (savedEntry?.id) {
      // Input manual tanpa memilih SKU SIKUTA → tetap masuk ke public.rekap_opname
      const manualId = `OPN-APP-${savedEntry.id}`
      const manualCode = [categoryName, sizeLabel, gradeCode, className].filter(Boolean).join(' ').trim() || manualId
      const ins = await sql`
        INSERT INTO public.rekap_opname (
          id, kode_material, gudang, blok, sloc, jenis, diameter, class,
          total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
        ) VALUES (
          ${manualId}, ${manualCode}, ${gudang}, ${blok}, ${sloc}, ${categoryName},
          ${sizeLabel}, ${className}, 0, ${nowStr},
          ${totalPcs}, ${nowStr}, ${totalPcs}, ${petugasName}
        )
        ON CONFLICT (id) DO UPDATE SET
          kode_material = EXCLUDED.kode_material,
          jenis = EXCLUDED.jenis,
          diameter = EXCLUDED.diameter,
          class = EXCLUDED.class,
          total_opname = EXCLUDED.total_opname,
          tanggal_opname = EXCLUDED.tanggal_opname,
          selisih = EXCLUDED.selisih,
          operator = EXCLUDED.operator
        RETURNING *
      `
      sikutaOpname = ins[0] || null

      if (sikutaOpname) {
        await enqueueSheetsOutbox(sql, {
          action: 'OPNAME',
          id: sikutaOpname.id,
          sku: sikutaOpname.kode_material,
          gudang,
          blok,
          totalStok: 0,
          totalOpname: totalPcs,
          tanggalOpname: nowStr,
          operator: petugasName
        }, event)
      }
    }
  } catch (syncErr) {
    // Jangan gagalkan simpan utama stock_opname_app jika tabel public belum siap
    console.warn('[opname-app/entries] Gagal sinkron ke public.rekap_opname:', syncErr)
  }

  return { ok: true, entry: savedEntry, sikutaOpname }
})
