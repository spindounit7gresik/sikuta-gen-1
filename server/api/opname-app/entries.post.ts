import { getNeonClient } from '~/server/utils/db'
import { ensureStockOpnameAppSchema } from '~/server/utils/appSchemas'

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
    return { ok: true, entry: updated[0] || null }
  }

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

  return { ok: true, entry: inserted[0] || null }
})
