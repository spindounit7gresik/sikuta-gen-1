import { readBody } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { enqueueSheetsOutbox } from '~/server/utils/sheetsOutbox'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const kodeProduk = String(body?.kodeProduk || '').trim().toUpperCase()
  const jenis = String(body?.jenis || '').trim().toUpperCase()
  const deskripsi = String(body?.deskripsi || '').trim()
  const ukuran = String(body?.ukuran || '').trim()
  const kelas = String(body?.kelas || '').trim().toUpperCase()
  const pengerjaan = String(body?.pengerjaan || '').trim().toUpperCase()

  if (!kodeProduk || !jenis || !deskripsi || !ukuran || !kelas || !pengerjaan) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Semua field DATA Produk Form (Kode Produk, Jenis, Deskripsi, Ukuran, Class, Pengerjaan) wajib diisi.'
    })
  }

  const namaMudah = [jenis, ukuran, kelas, kodeProduk].filter(Boolean).join(' ')
  const sql = getNeonClient(event)

  if (sql) {
    await sql`
      INSERT INTO public.data_produk (
        kode_produk, jenis, deskripsi, ukuran, class, pengerjaan, nama_mudah, diameter
      ) VALUES (
        ${kodeProduk}, ${jenis}, ${deskripsi}, ${ukuran}, ${kelas}, ${pengerjaan}, ${namaMudah}, ${ukuran}
      )
      ON CONFLICT (kode_produk) DO UPDATE SET
        jenis = EXCLUDED.jenis,
        deskripsi = EXCLUDED.deskripsi,
        ukuran = EXCLUDED.ukuran,
        class = EXCLUDED.class,
        pengerjaan = EXCLUDED.pengerjaan,
        nama_mudah = EXCLUDED.nama_mudah,
        diameter = EXCLUDED.diameter
    `
    await enqueueSheetsOutbox(sql, {
      action: 'ADD_PRODUCT',
      kode_produk: kodeProduk,
      jenis,
      deskripsi,
      ukuran,
      class: kelas,
      pengerjaan,
      nama_mudah: namaMudah,
      diameter: ukuran
    }, event)
  }

  return {
    ok: true,
    product: {
      kodeProduk,
      jenis,
      deskripsi,
      ukuran,
      kelas,
      pengerjaan,
      namaMudah,
      diameter: ukuran
    }
  }
})
