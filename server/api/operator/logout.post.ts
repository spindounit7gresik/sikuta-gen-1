import { defineEventHandler } from 'h3'
import { clearOperatorCookie } from '~/server/utils/operatorAuth'

export default defineEventHandler((event) => {
  clearOperatorCookie(event)
  return {
    ok: true,
    operator: 'guest',
    isGuest: true
  }
})
