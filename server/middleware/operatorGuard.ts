import { defineEventHandler, getMethod, getRequestURL, getHeader } from 'h3'
import { requireVerifiedOperator } from '~/server/utils/operatorAuth'

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

const OPERATOR_GUARD_ALLOWLIST = new Set([
  '/api/operator/login',
  '/api/operator/logout',
  '/api/auth/logout',
  '/api/sync/sheets',
  '/api/warehouse/sync',
  '/api/mapping-2d/sync',
  '/api/opname/count-pipes',
  '/api/outbox/pull',
  '/api/outbox/ack'
])

export default defineEventHandler(async (event) => {
  const method = getMethod(event).toUpperCase()
  if (!MUTATING_METHODS.has(method)) return

  const pathname = getRequestURL(event).pathname
  if (!pathname.startsWith('/api/')) return
  if (OPERATOR_GUARD_ALLOWLIST.has(pathname)) return

  // Allow server-to-server backup/import webhook if valid BACKUP_API_KEY is presented
  if (pathname === '/api/import/sheets') {
    const config = useRuntimeConfig(event)
    const cfEnv = (event.context as { cloudflare?: { env?: Record<string, string> } })?.cloudflare?.env
    const expectedKey = (cfEnv?.BACKUP_API_KEY || config.backupApiKey || process.env.BACKUP_API_KEY || '').trim()
    const providedKey = (getHeader(event, 'x-api-key') || '').trim()
    if (expectedKey && providedKey && providedKey === expectedKey) {
      return
    }
  }

  // Enforce verified operator session cookie on EVERY mutating API endpoint
  const verifiedOperator = await requireVerifiedOperator(event)
  event.context.verifiedOperator = verifiedOperator
})
