import { clearSessionCookie } from '~/server/utils/auth'
import { clearOperatorCookie } from '~/server/utils/operatorAuth'

export default defineEventHandler((event) => {
  clearSessionCookie(event)
  clearOperatorCookie(event)
  return { ok: true }
})
