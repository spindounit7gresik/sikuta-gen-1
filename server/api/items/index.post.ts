import { getNeonClient } from '~/server/utils/db'
import { computeNewSlocServer } from '~/server/utils/sikutaSync'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    return { skipped: true }
  }

  const body = await readBody(event)
  const sku = String(body.sku || '').trim()
  const gudang = String(body.gudang || 'A').trim().toUpperCase()
  const blok = String(body.blok || 'A1').trim().toUpperCase()
  const computedKey = `${sku}:${gudang}:${blok}`
  const sloc = String(body.sloc || '').trim() || computeNewSlocServer(gudang, blok)

  // Only store external image links (e.g. Google Drive URL); never store raw Base64 image data in Neon
  const rawImageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : ''
  const safeImageUrl = /^https?:\/\//i.test(rawImageUrl) ? rawImageUrl : null

  try {
    // Ensure Kode Produk exists in data_produk
    await sql`
      INSERT INTO public.data_produk (kode_produk, jenis, deskripsi, ukuran, class, pengerjaan, nama_mudah, diameter)
      VALUES (
        ${sku},
        ${body.jenis_pipa || body.name || 'PIPA'},
        ${body.deskripsi || body.name || sku},
        ${body.ukuran || ''},
        ${body.kelas || ''},
        ${'FG'},
        ${`${body.name || ''} ${sku}`.trim()},
        ${body.ukuran || ''}
      )
      ON CONFLICT (kode_produk) DO NOTHING
    `

    const prodRows = await sql`SELECT * FROM public.data_produk WHERE kode_produk = ${sku} LIMIT 1`
    const prod = prodRows[0] || {}

    const rows = await sql`
      INSERT INTO public.rekap_status_stok (
        computed_key, kode_material, gudang, blok, sloc_sap,
        jenis_pipa, ukuran, kelas, status, deskripsi,
        total_stok, tonase_kg, max_stock_pc, max_stock_kg,
        tanggal_masuk_tumpukan, gambar_terakhir, gudangblok
      ) VALUES (
        ${computedKey},
        ${sku},
        ${gudang},
        ${blok},
        ${sloc},
        ${prod.jenis || body.jenis_pipa || body.name || ''},
        ${prod.ukuran || body.ukuran || ''},
        ${prod.class || body.kelas || ''},
        ${'FG'},
        ${prod.deskripsi || body.deskripsi || body.name || ''},
        ${Number(body.current_stock ?? 0)},
        ${Number(body.tonase_kg ?? 0)},
        ${Number(body.max_stock ?? 0)},
        ${Number(body.max_stock_kg ?? 0)},
        ${body.tanggal_masuk_tumpukan || new Date().toISOString().slice(0, 10)},
        ${safeImageUrl},
        ${`${gudang}-${blok}`}
      )
      ON CONFLICT (computed_key) DO UPDATE SET
        total_stok = EXCLUDED.total_stok,
        tonase_kg = EXCLUDED.tonase_kg,
        sloc_sap = COALESCE(EXCLUDED.sloc_sap, public.rekap_status_stok.sloc_sap),
        tanggal_masuk_tumpukan = COALESCE(EXCLUDED.tanggal_masuk_tumpukan, public.rekap_status_stok.tanggal_masuk_tumpukan),
        gambar_terakhir = COALESCE(EXCLUDED.gambar_terakhir, public.rekap_status_stok.gambar_terakhir),
        updated_at = timezone('utc'::text, now())
      RETURNING *
    `
    return { item: rows[0] }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal menyimpan ke rekap_status_stok di Neon'
    })
  }
})
