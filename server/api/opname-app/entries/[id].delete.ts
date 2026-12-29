import { getNeonClient } from '~/server/utils/db'
import { ensureStockOpnameAppSchema } from '~/server/utils/appSchemas'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({ statusCode: 500, statusMessage: 'Database Neon belum terhubung.' })
  }

  await ensureStockOpnameAppSchema(sql)
  const id = Number(getRouterParam(event, 'id') || 0)
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID opname tidak valid.' })
  }

  const deletedRows = await sql`
    DELETE FROM stock_opname_app.opname_entries
    WHERE id = ${id}
    RETURNING *
  `
  const deleted = deletedRows[0]

  // Sinkron hapus ke public.rekap_opname SIKUTA GEN 1
  if (deleted) {
    try {
      const manualId = `OPN-APP-${id}`
      await sql`DELETE FROM public.rekap_opname WHERE id = ${manualId}`

      const sku = String(deleted.sku || '').trim()
      const gudang = String(deleted.gudang || '').trim().toUpperCase()
      const blok = String(deleted.blok || '').trim().toUpperCase()
      const inputDate = String(deleted.input_date || '').trim()

      if (sku && gudang && blok) {
        const remRows = await sql`
          SELECT COALESCE(SUM(total_pcs), 0)::int AS total_fisik, COUNT(*)::int AS cnt
          FROM stock_opname_app.opname_entries
          WHERE UPPER(gudang) = ${gudang}
            AND UPPER(blok) = ${blok}
            AND sku = ${sku}
            AND input_date = ${inputDate}
        `
        const cnt = Number(remRows[0]?.cnt || 0)
        if (cnt > 0) {
          const totalFisik = Number(remRows[0]?.total_fisik || 0)
          await sql`
            UPDATE public.rekap_opname
            SET
              total_opname = ${totalFisik},
              selisih = ${totalFisik} - COALESCE(total_stok, 0)
            WHERE kode_material = ${sku}
              AND UPPER(gudang) = ${gudang}
              AND UPPER(blok) = ${blok}
          `
        } else {
          await sql`
            UPDATE public.rekap_opname
            SET
              total_opname = NULL,
              selisih = NULL,
              tanggal_opname = ''
            WHERE kode_material = ${sku}
              AND UPPER(gudang) = ${gudang}
              AND UPPER(blok) = ${blok}
          `
        }
      }
    } catch (syncErr) {
      console.warn('[opname-app/delete] Gagal sinkron hapus ke public.rekap_opname:', syncErr)
    }
  }

  return { ok: true, deletedId: id }
})
