// app/middleware/guest.ts
// Prevents already-logged-in users from seeing /login and /register

import { useAuthStore } from '~/stores/auth.store'
export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()

  if (authStore.isAuthenticated) {
    return navigateTo(authStore.isAdmin ? '/admin' : '/expert')
  }
})