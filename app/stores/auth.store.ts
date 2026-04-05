// app/stores/auth.store.ts
import { ref, computed } from 'vue'
import { navigateTo }    from '#app'
import { $fetch }        from 'ofetch'          // ← explicit import, fully typed
import { defineStore }   from 'pinia'
import { publicRepository } from '~/repositories'
import type { AuthUser, LoginPayload } from '~/types/auth.types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)

  const isAuthenticated = computed(() => user.value !== null)
  const isAdmin         = computed(() => user.value?.role === 'admin')
  const isExpert        = computed(() => user.value?.role === 'expert')

  async function login(payload: LoginPayload): Promise<void> {
    const response = await publicRepository.login(payload)
    // role is now correctly typed as 'admin' | 'expert' from the repository
    user.value = { id: response.user.id, name: response.user.name, role: response.role }
  }

  async function logout(): Promise<void> {
    await publicRepository.logout()
    user.value = null
    await navigateTo('/login')
  }

  async function restoreSession(): Promise<void> {
    // Hard guard — this function must never run server-side
    // $fetch to /api/proxy/me during SSR would hit the server before
    // Nitro is ready to handle it, crashing the IPC worker
    if (import.meta.server) return

    try {
      const response = await $fetch<{ id: number; name: string; role: 'admin' | 'expert' }>(
        '/api/proxy/me' as string
      )
      user.value = { id: response.id, name: response.name, role: response.role }
    } catch {
      // 401 = no valid cookie = guest. This is normal, not an error.
      user.value = null
    }
  }

  return { user, isAuthenticated, isAdmin, isExpert, login, logout, restoreSession }
})