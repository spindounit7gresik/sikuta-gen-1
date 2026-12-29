import { getNeonClient } from '~/server/utils/db'
import { ensureStockOpnameAppSchema } from '~/server/utils/appSchemas'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 500, statusMessage: 'Database Neon belum terhubung.' })
  }

  await ensureStockOpnameAppSchema(sql)
  const body = await readBody<{
    kind: 'size' | 'grade' | 'class' | 'category'
    op: 'add' | 'delete'
    id?: string
    code?: string
    name?: string
    size_label?: string
    pcs_per_bundle?: number
  }>(event)

  const { kind, op } = body || {}

  if (kind === 'size') {
    if (op === 'add') {
      const lbl = String(body.size_label || '').trim()
      const ppb = Math.max(1, Number(body.pcs_per_bundle || 1))
      if (!lbl) throw createError({ statusCode: 400, statusMessage: 'Ukuran wajib diisi.' })
      await sql`
        INSERT INTO stock_opname_app.pipe_sizes (id, size_label, pcs_per_bundle, sort_order)
        VALUES (${lbl}, ${lbl}, ${ppb}, 99)
        ON CONFLICT (id) DO UPDATE SET size_label = EXCLUDED.size_label, pcs_per_bundle = EXCLUDED.pcs_per_bundle
      `
    } else if (op === 'delete' && body.id) {
      await sql`DELETE FROM stock_opname_app.pipe_sizes WHERE id = ${body.id}`
    }
  } else if (kind === 'grade') {
    if (op === 'add') {
      const code = String(body.code || '').trim()
      const name = String(body.name || code).trim()
      if (!code) throw createError({ statusCode: 400, statusMessage: 'Kode Grade wajib diisi.' })
      await sql`
        INSERT INTO stock_opname_app.pipe_grades (code, name)
        VALUES (${code}, ${name})
        ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      `
    } else if (op === 'delete' && body.code) {
      await sql`DELETE FROM stock_opname_app.pipe_grades WHERE code = ${body.code}`
    }
  } else if (kind === 'class') {
    if (op === 'add') {
      const code = String(body.code || '').trim()
      const name = String(body.name || code).trim()
      if (!code) throw createError({ statusCode: 400, statusMessage: 'Kode Class wajib diisi.' })
      await sql`
        INSERT INTO stock_opname_app.pipe_classes (code, name)
        VALUES (${code}, ${name})
        ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      `
    } else if (op === 'delete' && body.code) {
      await sql`DELETE FROM stock_opname_app.pipe_classes WHERE code = ${body.code}`
    }
  } else if (kind === 'category') {
    if (op === 'add') {
      const code = String(body.code || '').trim()
      const name = String(body.name || code).trim()
      if (!code) throw createError({ statusCode: 400, statusMessage: 'Kode Kategori wajib diisi.' })
      await sql`
        INSERT INTO stock_opname_app.pipe_categories (code, name)
        VALUES (${code}, ${name})
        ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      `
    } else if (op === 'delete' && body.code) {
      await sql`DELETE FROM stock_opname_app.pipe_categories WHERE code = ${body.code}`
    }
  }

  return { ok: true }
})
