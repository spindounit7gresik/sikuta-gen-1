import { getRequestURL, sendRedirect, setCookie } from 'h3'
import { getAuthEnv, OAUTH_STATE_COOKIE_NAME } from '~/server/utils/auth'

export default defineEventHandler((event) => {
  const { googleClientId, allowedEmail, configured } = getAuthEnv(event)
  const reqUrl = getRequestURL(event)

  if (!configured) {
    return sendRedirect(event, '/login?error=not_configured')
  }

  const stateBytes = new Uint8Array(16)
  crypto.getRandomValues(stateBytes)
  const state = Array.from(stateBytes, b => b.toString(16).padStart(2, '0')).join('')

  setCookie(event, OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    secure: reqUrl.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: 600
  })

  const redirectUri = `${reqUrl.origin}/api/auth/callback`
  const params = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
    login_hint: allowedEmail
  })

  return sendRedirect(event, `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
})
