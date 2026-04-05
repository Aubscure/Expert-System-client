// app/middleware/auth.ts
import { useAuthStore } from '~/stores/auth.store'

export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated) {
    return navigateTo('/login')
  }

  if (to.path.startsWith('/admin') && !authStore.isAdmin) {
    return navigateTo('/expert')
  }

  if (to.path.startsWith('/expert') && !authStore.isExpert) {
    return navigateTo('/admin')
  }
})