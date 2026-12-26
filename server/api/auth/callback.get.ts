import { getQuery, getCookie, deleteCookie, getRequestURL, sendRedirect } from 'h3'
import { getAuthEnv, setSessionCookie, OAUTH_STATE_COOKIE_NAME } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const code = String(query.code || '')
  const state = String(query.state || '')
  const oauthError = String(query.error || '')

  if (oauthError) {
    return sendRedirect(event, `/login?error=${encodeURIComponent(oauthError)}`)
  }

  const savedState = getCookie(event, OAUTH_STATE_COOKIE_NAME)
  deleteCookie(event, OAUTH_STATE_COOKIE_NAME, { path: '/' })

  if (!code || !state || !savedState || state !== savedState) {
    return sendRedirect(event, '/login?error=invalid_state')
  }

  const { googleClientId, googleClientSecret, allowedEmail, configured } = getAuthEnv(event)
  if (!configured) {
    return sendRedirect(event, '/login?error=not_configured')
  }

  const reqUrl = getRequestURL(event)
  const redirectUri = `${reqUrl.origin}/api/auth/callback`

  try {
    // Exchange authorization code for tokens
    const tokenRes = await $fetch<{ access_token?: string; id_token?: string }>('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }).toString()
    })

    if (!tokenRes?.access_token) {
      return sendRedirect(event, '/login?error=token_failed')
    }

    // Verify user identity via Google UserInfo API
    const userInfo = await $fetch<{
      email?: string
      email_verified?: boolean
      name?: string
      picture?: string
    }>('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenRes.access_token}` }
    })

    const email = (userInfo?.email || '').trim().toLowerCase()
    if (!email || !userInfo?.email_verified || email !== allowedEmail) {
      return sendRedirect(
        event,
        `/login?error=unauthorized&email=${encodeURIComponent(email || 'unknown')}`
      )
    }

    await setSessionCookie(event, {
      email,
      name: userInfo.name || 'Spindo Unit 7 Gresik',
      picture: userInfo.picture || ''
    })

    return sendRedirect(event, '/?welcome=1')
  } catch (err: any) {
    console.error('Google OAuth callback error:', err)
    return sendRedirect(event, '/login?error=oauth_failed')
  }
})
