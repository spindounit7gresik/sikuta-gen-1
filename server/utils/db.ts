import { neon } from '@neondatabase/serverless'
import type { H3Event } from 'h3'

function sanitizeDatabaseUrl(raw: string): string {
  let url = raw.trim()
  if (url.toLowerCase().startsWith('psql ')) {
    url = url.slice(5).trim()
  }
  if ((url.startsWith("'") && url.endsWith("'")) || (url.startsWith('"') && url.endsWith('"'))) {
    url = url.slice(1, -1).trim()
  }
  return url
}

/**
 * Resolve Neon PostgreSQL SQL client from Nuxt runtimeConfig or Cloudflare Pages bindings.
 */
export const getNeonClient = (event: H3Event) => {
  const config = useRuntimeConfig(event)
  const cfEnv = (event.context as { cloudflare?: { env?: Record<string, string> } })?.cloudflare?.env

  const rawUrl =
    cfEnv?.DATABASE_URL ||
    cfEnv?.NUXT_DATABASE_URL ||
    config.databaseUrl ||
    process.env.DATABASE_URL ||
    ''

  const databaseUrl = sanitizeDatabaseUrl(rawUrl)

  if (!databaseUrl || !databaseUrl.startsWith('postgres')) {
    return null
  }

  return neon(databaseUrl)
}
