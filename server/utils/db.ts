import { neon } from '@neondatabase/serverless'
import type { H3Event } from 'h3'

/**
 * Resolve Neon PostgreSQL SQL client from Nuxt runtimeConfig or Cloudflare Pages bindings.
 */
export const getNeonClient = (event: H3Event) => {
  const config = useRuntimeConfig(event)
  const cfEnv = (event.context as { cloudflare?: { env?: Record<string, string> } })?.cloudflare?.env

  const databaseUrl = (
    cfEnv?.DATABASE_URL ||
    cfEnv?.NUXT_DATABASE_URL ||
    config.databaseUrl ||
    process.env.DATABASE_URL ||
    ''
  ).trim()

  if (!databaseUrl || !databaseUrl.startsWith('postgres')) {
    return null
  }

  return neon(databaseUrl)
}
