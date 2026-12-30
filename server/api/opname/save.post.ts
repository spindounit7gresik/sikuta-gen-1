import { getNeonClient } from '~/server/utils/db'
import { enqueueSheetsOutbox } from '~/server/utils/sheetsOutbox'
import { formatNowWib } from '~/utils/dateSort'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)
  if (!sql) return { skipped: true }

  const body = await readBody(event)
  if (!body?.id) {
    throw createError({ statusCode: 400, statusMessage: 'ID opname wajib diisi' })
  }

  const totalStok = Number(body.totalStok ?? 0)
  const totalOpname = body.totalOpname !== null && body.totalOpname !== undefined && body.totalOpname !== ''
    ? Number(body.totalOpname)
    : null
  const selisih = totalOpname !== null ? totalOpname - totalStok : null
  const updateTotalStok = Boolean(body.updateTotalStok)
  const isFullEdit = Boolean(body.fullEdit)
  const nowStr = formatNowWib()

  let rows: any[] = []

  if (isFullEdit) {
    rows = await sql`
      UPDATE public.rekap_opname
      SET
        kode_material = COALESCE(NULLIF(${String(body.sku || '').trim()}, ''), kode_material),
        gudang = COALESCE(NULLIF(${String(body.gudang || '').trim().toUpperCase()}, ''), gudang),
        blok = COALESCE(NULLIF(${String(body.blok || '').trim().toUpperCase()}, ''), blok),
        sloc = ${String(body.sloc ?? '')},
        jenis = ${String(body.jenis ?? '')},
        diameter = ${String(body.diameter ?? '')},
        class = ${String(body.kelas ?? '')},
        total_stok = ${totalStok},
        tanggal_update = ${String(body.tanggalUpdate || nowStr)},
        total_opname = ${totalOpname},
        tanggal_opname = ${String(body.tanggalOpname || '')},
        selisih = ${selisih},
        operator = ${String(body.operator || '')}
      WHERE id = ${body.id}
      RETURNING *
    `
  } else if (updateTotalStok) {
    rows = await sql`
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
  } else {
    rows = await sql`
      UPDATE public.rekap_opname
      SET
        total_opname = ${totalOpname},
        tanggal_opname = ${body.tanggalOpname || nowStr},
        selisih = ${selisih},
        operator = ${body.operator || ''}
      WHERE id = ${body.id}
      RETURNING *
    `
  }

  const opnameRow = rows[0] || null
  await enqueueSheetsOutbox(sql, {
    action: 'OPNAME',
    id: body.id,
    sku: opnameRow?.kode_material || body.sku || '',
    gudang: opnameRow?.gudang || body.gudang || 'A',
    blok: opnameRow?.blok || body.blok || 'A1',
    totalStok,
    totalOpname,
    tanggalOpname: body.tanggalOpname || nowStr,
    operator: body.operator || ''
  }, event)

  return { opname: opnameRow }
})
