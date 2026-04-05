// app/plugins/restore-session.ts
// Runs once on app initialization — restores user identity from the HttpOnly cookie
// If the cookie is expired, restoreSession() silently fails and user stays as guest

import { useAuthStore } from '~/stores/auth.store'
export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore()

  // Only attempt session restoration if Pinia has no user yet
  // Avoids double-fetching on navigation
  if (!authStore.isAuthenticated) {
    await authStore.restoreSession()
  }
})