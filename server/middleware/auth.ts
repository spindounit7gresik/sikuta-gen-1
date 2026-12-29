import { getRequestURL } from 'h3'
import { getSessionUser } from '~/server/utils/auth'

/**
 * Protect all private warehouse/inventory API endpoints so unauthenticated callers
 * cannot read or modify Neon data without a verified spindounit7gresik@gmail.com session.
 */
export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname

  if (!pathname.startsWith('/api/')) return
  if (
    pathname.startsWith('/api/auth/') ||
    pathname === '/api/health' ||
    pathname === '/api/sync/sheets' ||
    pathname === '/api/outbox/pull' ||
    pathname === '/api/outbox/ack'
  ) return

  const user = await getSessionUser(event)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Akses ditolak. Silakan login menggunakan akun Google spindounit7gresik@gmail.com.'
    })
  }
})
