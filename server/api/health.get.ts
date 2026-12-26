import { getNeonClient } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const sql = getNeonClient(event)

  if (!sql) {
    return {
      configured: false,
      connected: false,
      provider: 'neon',
      message: 'DATABASE_URL belum diatur. Berjalan dalam mode lokal/demo.'
    }
  }

  try {
    await sql`SELECT 1 AS ok`
    return {
      configured: true,
      connected: true,
      provider: 'neon',
      message: 'Terhubung ke Neon PostgreSQL.'
    }
  } catch (err: any) {
    return {
      configured: true,
      connected: false,
      provider: 'neon',
      message: err?.message || 'Gagal menghubungi Neon PostgreSQL.'
    }
  }
})
