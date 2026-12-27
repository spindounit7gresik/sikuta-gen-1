import { defineEventHandler } from 'h3'
import { getVerifiedOperator } from '~/server/utils/operatorAuth'

export default defineEventHandler(async (event) => {
  const op = await getVerifiedOperator(event)
  return {
    operator: op || 'guest',
    isGuest: !op
  }
})
