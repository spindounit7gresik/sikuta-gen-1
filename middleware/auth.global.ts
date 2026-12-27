import { useAuth } from '~/composables/useAuth'
import { useOperator } from '~/composables/useOperator'

export default defineNuxtRouteMiddleware(async (to) => {
  const { fetchSession } = useAuth()
  const isAuthed = await fetchSession()

  if (to.path === '/login') {
    if (isAuthed) {
      const { isGuest } = useOperator()
      return navigateTo(isGuest.value ? '/pengaturan-operator' : '/')
    }
    return
  }

  if (!isAuthed) {
    return navigateTo('/login')
  }

  // Kunci seluruh halaman jika status masih Guest (belum verifikasi akun Operator)
  const { isGuest } = useOperator()
  if (isGuest.value && to.path !== '/pengaturan-operator') {
    return navigateTo('/pengaturan-operator')
  }
})
