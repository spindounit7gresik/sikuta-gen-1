import { getNeonClient } from '~/server/utils/db'
import { ensureStockOpnameAppSchema } from '~/server/utils/appSchemas'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { ok: false, entries: [], sizes: [], grades: [], classes: [], categories: [] }
  }

  await ensureStockOpnameAppSchema(sql)

  const [entries, sizes, grades, classes, categories] = await Promise.all([
    sql`
      SELECT
        id, gudang, blok, sloc, sku, size_label, pcs_per_bundle,
        grade_code, class_name, category_name,
        bdl_per_row, row_count, adjust_bundles, total_bundles, loose_pcs, total_pcs,
        petugas_name, input_date, created_at, updated_at
      FROM stock_opname_app.opname_entries
      ORDER BY id DESC
      LIMIT 1000
    `,
    sql`SELECT id, size_label, pcs_per_bundle FROM stock_opname_app.pipe_sizes ORDER BY sort_order ASC, id ASC`,
    sql`SELECT code, name FROM stock_opname_app.pipe_grades ORDER BY code ASC`,
    sql`SELECT code, name FROM stock_opname_app.pipe_classes ORDER BY code ASC`,
    sql`SELECT code, name FROM stock_opname_app.pipe_categories ORDER BY name ASC`
  ])

  return {
    ok: true,
    schema: 'stock_opname_app',
    entries: entries.map((e: any) => ({
      ...e,
      id: Number(e.id),
      pcs_per_bundle: Number(e.pcs_per_bundle || 1),
      bdl_per_row: Number(e.bdl_per_row || 0),
      row_count: Number(e.row_count || 0),
      adjust_bundles: Number(e.adjust_bundles || 0),
      total_bundles: Number(e.total_bundles || 0),
      loose_pcs: Number(e.loose_pcs || 0),
      total_pcs: Number(e.total_pcs || 0)
    })),
    sizes: sizes.map((s: any) => ({
      id: String(s.id),
      size_label: String(s.size_label),
      pcs_per_bundle: Number(s.pcs_per_bundle || 1)
    })),
    grades,
    classes,
    categories
  }
})
