// app/repositories/admin.repository.ts
import type { AdminStats, Expert, Invitation } from '~/types/admin.types'

// $fetch.create bypasses Nuxt's typed router inference entirely
// This is the correct pattern when you have dynamic proxy routes
const apiFetch = $fetch.create({})

const adminRepository = {
  async getStats(): Promise<AdminStats> {
    return apiFetch<AdminStats>('/api/proxy/admin/stats' as string)
  },

  async getExperts(): Promise<{ data: Expert[] }> {
    return apiFetch<{ data: Expert[] }>('/api/proxy/admin/experts' as string)
  },

  async deactivateExpert(id: number): Promise<void> {
    return apiFetch<void>(`/api/proxy/admin/experts/${id}` as string, { method: 'DELETE' })
  },

  async getInvitations(): Promise<{ data: Invitation[] }> {
    return apiFetch<{ data: Invitation[] }>('/api/proxy/admin/invitations' as string)
  },

  async createInvitation(email?: string): Promise<{ invitation: Invitation; registration_url: string }> {
    return apiFetch<{ invitation: Invitation; registration_url: string }>(
      '/api/proxy/admin/invitations' as string,
      { method: 'POST', body: email ? { email } : {} }
    )
  },

  async revokeInvitation(id: number): Promise<void> {
    return apiFetch<void>(`/api/proxy/admin/invitations/${id}` as string, { method: 'DELETE' })
  },
}

export { adminRepository }