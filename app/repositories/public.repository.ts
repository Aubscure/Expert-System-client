// app/repositories/public.repository.ts
const publicRepository = {
  // ── Public calls — no auth ─────────────────────────────────────────────
  async getQuestionnaires(page = 1) {
    return $fetch(`/api/public/questionnaires?page=${page}` as string)
  },

  async getQuestionnaire(id: number) {
    return $fetch(`/api/public/questionnaires/${id}` as string)
  },

  async createSession(questionnaireId: number) {
    return $fetch('/api/public/sessions' as string, {
      method: 'POST',
      body: { questionnaire_id: questionnaireId },
    })
  },

  async submitResponses(uuid: string, responses: any[]) {
    return $fetch(`/api/public/sessions/${uuid}/responses` as string, {
      method: 'POST',
      body: { responses },
    })
  },

  async completeSession(uuid: string) {
    return $fetch(`/api/public/sessions/${uuid}/complete` as string, { method: 'POST' })
  },

  async getResult(uuid: string) {
    return $fetch(`/api/public/sessions/${uuid}/result` as string)
  },

  getPdfUrl(uuid: string, displayName?: string): string {
    const name = displayName ? `?name=${encodeURIComponent(displayName)}` : ''
    return `/api/public/sessions/${uuid}/pdf${name}`
  },

  async validateInvitation(token: string) {
    return $fetch(`/api/public/invitations/validate?token=${encodeURIComponent(token)}` as string)
  },

  async registerExpert(payload: any) {
    return $fetch('/api/public/register' as string, { method: 'POST', body: payload })
  },

  // ── Auth calls — go through BFF which sets/reads HttpOnly cookie ───────
  async login(payload: any): Promise<{ user: { id: number; name: string }; role: 'admin' | 'expert' }> {
    return $fetch('/api/auth/login' as any, { method: 'POST', body: payload })
  },

  async logout() {
    return $fetch('/api/auth/logout' as string, { method: 'POST' })
  },
}

export { publicRepository }