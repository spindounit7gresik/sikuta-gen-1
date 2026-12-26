import { useAuth } from '~/composables/useAuth'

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
})
