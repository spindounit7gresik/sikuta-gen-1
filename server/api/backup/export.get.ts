import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const expectedKey = (config.backupApiKey || process.env.BACKUP_API_KEY || '').trim()
  const query = getQuery(event)
  const providedKey = (getHeader(event, 'x-backup-key') || (query.key as string) || '').trim()

  if (expectedKey && providedKey !== expectedKey) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: backup key tidak valid'
    })
  }

  const sql = getNeonClient(event)
  if (!sql) {
    throw createError({
      statusCode: 503,
      statusMessage: 'DATABASE_URL belum dikonfigurasi di server'
    })
  }

  try {
    const [statusStok, rekapMuatan, rekapOpname] = await Promise.all([
      sql`SELECT * FROM public.rekap_status_stok ORDER BY kode_material ASC`,
      sql`SELECT * FROM public.rekap_muatan ORDER BY created_at DESC LIMIT 500`,
      sql`SELECT * FROM public.rekap_opname ORDER BY gudang ASC, blok ASC`
    ])

    return {
      exported_at: new Date().toISOString(),
      provider: 'neon-postgresql-sikuta',
      counts: {
        rekap_status_stok: statusStok.length,
        rekap_muatan: rekapMuatan.length,
        rekap_opname: rekapOpname.length
      },
      rekap_status_stok: statusStok,
      rekap_muatan: rekapMuatan,
      rekap_opname: rekapOpname
    }
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: err?.message || 'Gagal mengekspor data backup SIKUTA dari Neon'
    })
  }
})
