import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { skipped: true }
  }

  const id = decodeURIComponent(getRouterParam(event, 'id') || '')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID item wajib diisi' })
  }

  // Only allow external image links (e.g. Google Drive URL); never store raw Base64 image data in Neon
  const rawImageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : ''
  const safeImageUrl = /^https?:\/\//i.test(rawImageUrl) ? rawImageUrl : null

  try {
    const rows = await sql`
      UPDATE public.rekap_status_stok
      SET
        total_stok = COALESCE(${body.current_stock !== undefined ? Number(body.current_stock) : null}, total_stok),
        tonase_kg = COALESCE(${body.tonase_kg !== undefined ? Number(body.tonase_kg) : null}, tonase_kg),
        sloc_sap = COALESCE(${body.sloc ?? null}, sloc_sap),
        tanggal_masuk_tumpukan = COALESCE(${body.tanggal_masuk_tumpukan ?? null}, tanggal_masuk_tumpukan),
        gambar_terakhir = COALESCE(${safeImageUrl}, gambar_terakhir),
        updated_at = timezone('utc'::text, now())
      WHERE computed_key = ${id}
      RETURNING *
    `
    return { item: rows[0] || null }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal memperbarui rekap_status_stok di Neon'
    })
  }
})
