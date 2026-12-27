import { useAuth } from '~/composables/useAuth'
import { useOperator } from '~/composables/useOperator'

export default defineNuxtRouteMiddleware(async (to) => {
  const { fetchSession } = useAuth()
  const isAuthed = await fetchSession()

  if (to.path === '/login') {
    if (isAuthed) {
      return navigateTo('/')
    }
    return
  }

  if (!isAuthed) {
    return navigateTo('/login')
  }

  // Sync verified operator status from signed HttpOnly cookie (Guest is allowed to VIEW all pages in read-only mode)
  const { fetchOperatorSession } = useOperator()
  await fetchOperatorSession()
})
