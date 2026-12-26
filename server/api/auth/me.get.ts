import { getAuthEnv, getSessionUser } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const { configured, allowedEmail } = getAuthEnv(event)
  const user = await getSessionUser(event)

  if (!user) {
    return {
      authenticated: false,
      configured,
      allowedEmail,
      user: null
    }
  }

  return {
    authenticated: true,
    configured,
    allowedEmail,
    user: {
      email: user.email,
      name: user.name,
      picture: user.picture || ''
    }
  }
})
