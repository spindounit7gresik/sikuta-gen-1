import type { H3Event } from 'h3'
import { getCookie, setCookie, deleteCookie, getRequestURL } from 'h3'

export const SESSION_COOKIE_NAME = 'sikuta_session'
export const OAUTH_STATE_COOKIE_NAME = 'sikuta_oauth_state'
const DEFAULT_ALLOWED_EMAIL = 'spindounit7gresik@gmail.com'
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30 // 30 days

export interface SessionUser {
  email: string
  name: string
  picture?: string
  exp: number
}

export function getAuthEnv(event: H3Event) {
  const config = useRuntimeConfig(event)
  const cfEnv = (event.context as { cloudflare?: { env?: Record<string, string> } })?.cloudflare?.env

  const googleClientId = (
    cfEnv?.GOOGLE_CLIENT_ID ||
    cfEnv?.NUXT_GOOGLE_CLIENT_ID ||
    config.googleClientId ||
    process.env.GOOGLE_CLIENT_ID ||
    ''
  ).trim()

  const googleClientSecret = (
    cfEnv?.GOOGLE_CLIENT_SECRET ||
    cfEnv?.NUXT_GOOGLE_CLIENT_SECRET ||
    config.googleClientSecret ||
    process.env.GOOGLE_CLIENT_SECRET ||
    ''
  ).trim()

  const authSecret = (
    cfEnv?.AUTH_SECRET ||
    cfEnv?.NUXT_AUTH_SECRET ||
    config.authSecret ||
    process.env.AUTH_SECRET ||
    googleClientSecret ||
    'sikuta-gen1-spindo-fallback-secret-key'
  ).trim()

  const allowedEmail = (
    cfEnv?.ALLOWED_GOOGLE_EMAIL ||
    config.allowedGoogleEmail ||
    process.env.ALLOWED_GOOGLE_EMAIL ||
    DEFAULT_ALLOWED_EMAIL
  ).trim().toLowerCase()

  return {
    googleClientId,
    googleClientSecret,
    authSecret,
    allowedEmail,
    configured: Boolean(googleClientId && googleClientSecret)
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return toBase64Url(new Uint8Array(sig))
}

export async function createSessionToken(user: Omit<SessionUser, 'exp'>, secret: string): Promise<string> {
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC
  }
  const encodedPayload = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)))
  const signature = await hmacSign(encodedPayload, secret)
  return `${encodedPayload}.${signature}`
}

export async function verifySessionToken(token: string, secret: string): Promise<SessionUser | null> {
  if (!token || !token.includes('.')) return null
  const [encodedPayload, signature] = token.split('.')
  if (!encodedPayload || !signature) return null

  const expectedSig = await hmacSign(encodedPayload, secret)
  if (signature !== expectedSig) return null

  try {
    const jsonStr = new TextDecoder().decode(fromBase64Url(encodedPayload))
    const payload = JSON.parse(jsonStr) as SessionUser
    if (!payload.email || !payload.exp) return null
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export async function getSessionUser(event: H3Event): Promise<SessionUser | null> {
  const token = getCookie(event, SESSION_COOKIE_NAME)
  if (!token) return null
  const { authSecret, allowedEmail } = getAuthEnv(event)
  const user = await verifySessionToken(token, authSecret)
  if (!user) return null
  if (user.email.toLowerCase() !== allowedEmail) return null
  return user
}

export async function setSessionCookie(event: H3Event, user: Omit<SessionUser, 'exp'>) {
  const { authSecret } = getAuthEnv(event)
  const token = await createSessionToken(user, authSecret)
  const url = getRequestURL(event)
  setCookie(event, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: url.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE_NAME, { path: '/' })
}
