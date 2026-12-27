import { defineEventHandler, readBody } from 'h3'
import { verifyOperatorCredentials, setOperatorCookie, clearOperatorCookie } from '~/server/utils/operatorAuth'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ name?: string; pass?: string }>(event)
  const verified = verifyOperatorCredentials(body?.name || '', body?.pass || '')

  if (!verified) {
    clearOperatorCookie(event)
    return {
      ok: false,
      operator: 'guest',
      isGuest: true,
      message: 'Password tidak cocok dengan nama operator yang dipilih.'
    }
  }

  await setOperatorCookie(event, verified.name)
  return {
    ok: true,
    operator: verified.name,
    isGuest: false
  }
})
