import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { configured: false, items: [], warehouses: [], categories: [], suppliers: [], transactions: [] }
  }

  try {
    const [warehouses, categories, suppliers, items, transactions] = await Promise.all([
      sql`SELECT * FROM public.warehouses ORDER BY code ASC`,
      sql`SELECT * FROM public.categories ORDER BY code ASC`,
      sql`SELECT * FROM public.suppliers ORDER BY code ASC`,
      sql`SELECT * FROM public.items ORDER BY updated_at DESC`,
      sql`SELECT * FROM public.stock_transactions ORDER BY created_at DESC LIMIT 200`
    ])

    return {
      configured: true,
      warehouses,
      categories,
      suppliers,
      items,
      transactions
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal memuat data dari Neon PostgreSQL'
    })
  }
})
