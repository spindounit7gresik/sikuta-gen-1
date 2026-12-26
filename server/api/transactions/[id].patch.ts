import { getRouterParam, readBody } from 'h3'
import { getNeonClient } from '~/server/utils/db'
import { computeNewSlocServer } from '~/server/utils/sikutaSync'
import { forwardToAppsScript } from '~/server/utils/gsheetWebhook'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 503, statusMessage: 'Database Neon belum terhubung.' })
  }

  const id = decodeURIComponent(String(getRouterParam(event, 'id') || '')).trim()
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID transaksi tidak valid.' })
  }

  const body = await readBody(event)
  const mode = String(body?.mode || 'FULL').toUpperCase()

  try {
    const existingRows = await sql`SELECT * FROM public.rekap_muatan WHERE id = ${id} LIMIT 1`
    if (existingRows.length === 0) {
      throw createError({ statusCode: 404, statusMessage: 'Transaksi tidak ditemukan di database.' })
    }
    const prev = existingRows[0]
    const nowFormatted = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).replace(/\./g, ':')

    if (mode === 'KASIE') {
      const verifikasi = String(body?.verifikasi_kasie || '').trim()
      const komentar = String(body?.komentar_kasie || '').trim()
      if (!verifikasi) {
        throw createError({ statusCode: 400, statusMessage: 'Verifikasi Kasie wajib dipilih.' })
      }

      await sql`
        UPDATE public.rekap_muatan
        SET
          verifikasi_kasie = ${verifikasi},
          komentar_kasie = ${komentar},
          tanggal_verifikasi_kasie = ${nowFormatted}
        WHERE id = ${id}
      `

      const computedKey = `${prev.kode_material}:${prev.gudang}:${prev.blok}`
      await sql`
        UPDATE public.rekap_status_stok
        SET
          status_verifikasi_terakhir_kasie = ${verifikasi},
          tanggal_verifikasi_terakhir_kasie = ${nowFormatted},
          komentar_terakhir_kasie = ${komentar},
          updated_at = NOW()
        WHERE computed_key = ${computedKey}
      `

      forwardToAppsScript(event, {
        action: 'EDIT_TRANSACTION',
        mode: 'KASIE',
        id,
        verifikasi_kasie: verifikasi,
        komentar_kasie: komentar,
        tanggal_verifikasi_kasie: nowFormatted
      })

      return {
        ok: true,
        id,
        verifikasi_kasie: verifikasi,
        komentar_kasie: komentar,
        tanggal_verifikasi_kasie: nowFormatted
      }
    }

    if (mode === 'KADEP') {
      const verifikasi = String(body?.verifikasi_kadep || '').trim()
      const komentar = String(body?.komentar_kadep || '').trim()
      if (!verifikasi) {
        throw createError({ statusCode: 400, statusMessage: 'Verifikasi Kadep wajib dipilih.' })
      }

      await sql`
        UPDATE public.rekap_muatan
        SET
          verifikasi_kadep = ${verifikasi},
          komentar_kadep = ${komentar},
          tanggal_verifikasi_kadep = ${nowFormatted}
        WHERE id = ${id}
      `

      const computedKey = `${prev.kode_material}:${prev.gudang}:${prev.blok}`
      await sql`
        UPDATE public.rekap_status_stok
        SET
          status_verifikasi_terakhir_kadep = ${verifikasi},
          tanggal_verifikasi_terakhir_kadep = ${nowFormatted},
          komentar_terakhir_kadep = ${komentar},
          updated_at = NOW()
        WHERE computed_key = ${computedKey}
      `

      forwardToAppsScript(event, {
        action: 'EDIT_TRANSACTION',
        mode: 'KADEP',
        id,
        verifikasi_kadep: verifikasi,
        komentar_kadep: komentar,
        tanggal_verifikasi_kadep: nowFormatted
      })

      return {
        ok: true,
        id,
        verifikasi_kadep: verifikasi,
        komentar_kadep: komentar,
        tanggal_verifikasi_kadep: nowFormatted
      }
    }

    // MODE: FULL EDIT
    const tanggal = String(body?.tanggal ?? prev.tanggal ?? '').trim()
    const keterangan = String(body?.keterangan ?? prev.keterangan ?? '').trim()
    const masuk = Math.max(0, Number(body?.masuk ?? prev.masuk ?? 0) || 0)
    const keluar = Math.max(0, Number(body?.keluar ?? prev.keluar ?? 0) || 0)
    const nomor_dokumen = String(body?.nomor_dokumen ?? prev.nomor_dokumen ?? '').trim()
    const petugas = String(body?.petugas ?? prev.petugas ?? '').trim()
    const kode_material = String(body?.kode_material ?? prev.kode_material ?? '').trim()
    const gudang = String(body?.gudang ?? prev.gudang ?? '').trim().toUpperCase()
    const blok = String(body?.blok ?? prev.blok ?? '').trim().toUpperCase()
    const sloc = gudang && blok ? computeNewSlocServer(gudang, blok) : (prev.sloc || '')

    // Enforce URL-only images (never store Base64 data URIs in Neon)
    const rawImg = String(body?.gambar ?? prev.gambar ?? '').trim()
    if (rawImg && !/^https?:\/\//i.test(rawImg)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Gambar harus berupa link URL (misal link Google Drive https://...), bukan file mentah.'
      })
    }
    const gambar = rawImg || null

    const prevDelta = Number(prev.masuk || 0) - Number(prev.keluar || 0)
    const newDelta = masuk - keluar

    await sql`
      UPDATE public.rekap_muatan
      SET
        tanggal = ${tanggal},
        keterangan = ${keterangan},
        masuk = ${masuk},
        keluar = ${keluar},
        perubahan_stok = ${newDelta},
        nomor_dokumen = ${nomor_dokumen},
        petugas = ${petugas},
        gambar = ${gambar},
        kode_material = ${kode_material},
        gudang = ${gudang},
        blok = ${blok},
        sloc = ${sloc}
      WHERE id = ${id}
    `

    // Adjust stock in rekap_status_stok if delta or location changed
    const prevKey = `${prev.kode_material}:${prev.gudang}:${prev.blok}`
    const newKey = `${kode_material}:${gudang}:${blok}`

    if (prevKey === newKey) {
      const diff = newDelta - prevDelta
      if (diff !== 0) {
        await sql`
          UPDATE public.rekap_status_stok
          SET total_stok = GREATEST(0, COALESCE(total_stok, 0) + ${diff}), updated_at = NOW()
          WHERE computed_key = ${newKey}
        `
      }
    } else {
      if (prevDelta !== 0) {
        await sql`
          UPDATE public.rekap_status_stok
          SET total_stok = GREATEST(0, COALESCE(total_stok, 0) - ${prevDelta}), updated_at = NOW()
          WHERE computed_key = ${prevKey}
        `
      }
      if (newDelta !== 0) {
        await sql`
          UPDATE public.rekap_status_stok
          SET total_stok = GREATEST(0, COALESCE(total_stok, 0) + ${newDelta}), updated_at = NOW()
          WHERE computed_key = ${newKey}
        `
      }
    }

    forwardToAppsScript(event, {
      action: 'EDIT_TRANSACTION',
      mode: 'FULL',
      id,
      tanggal,
      keterangan,
      masuk,
      keluar,
      nomor_dokumen,
      petugas,
      gambar: gambar || '',
      kode_material,
      gudang,
      blok,
      sloc
    })

    return {
      ok: true,
      id,
      tanggal,
      keterangan,
      masuk,
      keluar,
      perubahan_stok: newDelta,
      nomor_dokumen,
      petugas,
      gambar: gambar || '',
      kode_material,
      gudang,
      blok,
      sloc
    }
  } catch (err: any) {
    if (err?.statusCode) throw err
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal memperbarui transaksi di Neon.'
    })
  }
})
