import { getNeonClient } from '~/server/utils/db'
import { forwardToAppsScript } from '~/server/utils/gsheetWebhook'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) return { skipped: true }

  const body = await readBody(event)
  if (!body?.id) {
    throw createError({ statusCode: 400, statusMessage: 'ID opname wajib diisi' })
  }

  const totalStok = Number(body.totalStok ?? 0)
  const totalOpname = body.totalOpname !== null && body.totalOpname !== undefined ? Number(body.totalOpname) : null
  const selisih = totalOpname !== null ? totalOpname - totalStok : null
  const updateTotalStok = Boolean(body.updateTotalStok)
  const nowStr = new Date().toLocaleString('id-ID')

  const rows = updateTotalStok
    ? await sql`
        UPDATE public.rekap_opname
        SET
          total_stok = ${totalStok},
          tanggal_update = ${nowStr},
          total_opname = ${totalOpname},
          tanggal_opname = ${body.tanggalOpname || nowStr},
          selisih = ${selisih},
          operator = ${body.operator || ''}
        WHERE id = ${body.id}
        RETURNING *
      `
    : await sql`
        UPDATE public.rekap_opname
        SET
          total_opname = ${totalOpname},
          tanggal_opname = ${body.tanggalOpname || nowStr},
          selisih = ${selisih},
          operator = ${body.operator || ''}
        WHERE id = ${body.id}
        RETURNING *
      `
  const opnameRow = rows[0] || null
  forwardToAppsScript(event, {
    action: 'OPNAME',
    id: body.id,
    sku: opnameRow?.kode_material || body.sku || '',
    gudang: opnameRow?.gudang || body.gudang || 'A',
    blok: opnameRow?.blok || body.blok || 'A1',
    totalStok,
    totalOpname,
    tanggalOpname: body.tanggalOpname || new Date().toLocaleString('id-ID'),
    operator: body.operator || ''
  })

  return { opname: opnameRow }
})
