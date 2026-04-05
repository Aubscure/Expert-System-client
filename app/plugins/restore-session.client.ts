// app/plugins/restore-session.client.ts  ← rename: add .client before .ts
// The .client suffix tells Nuxt to NEVER run this during SSR
// Session restoration is a browser-only concern

import { useAuthStore } from '~/stores/auth.store'

export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated) {
    await authStore.restoreSession()
  }
})