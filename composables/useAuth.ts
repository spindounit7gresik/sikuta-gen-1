export interface AuthUser {
  email: string
  name: string
  picture?: string
}

export function useAuth() {
  const user = useState<AuthUser | null>('sikuta_auth_user', () => null)
  const authenticated = useState<boolean>('sikuta_auth_ok', () => false)
  const checked = useState<boolean>('sikuta_auth_checked', () => false)
  const oauthConfigured = useState<boolean>('sikuta_auth_configured', () => true)
  const allowedEmail = useState<string>('sikuta_auth_allowed', () => 'spindounit7gresik@gmail.com')

  const fetchSession = async (force = false) => {
    if (checked.value && !force) return authenticated.value

    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const res = await $fetch<{
        authenticated: boolean
        configured: boolean
        allowedEmail: string
        user: AuthUser | null
      }>('/api/auth/me', { headers })

      authenticated.value = Boolean(res?.authenticated)
      oauthConfigured.value = Boolean(res?.configured)
      if (res?.allowedEmail) allowedEmail.value = res.allowedEmail
      user.value = res?.user || null
    } catch {
      authenticated.value = false
      user.value = null
    } finally {
      checked.value = true
    }

    return authenticated.value
  }

  const logout = async () => {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Ignore network errors on logout
    }
    authenticated.value = false
    user.value = null
    checked.value = true
    await navigateTo('/login')
  }

  return {
    user,
    authenticated,
    checked,
    oauthConfigured,
    allowedEmail,
    fetchSession,
    logout
  }
}
