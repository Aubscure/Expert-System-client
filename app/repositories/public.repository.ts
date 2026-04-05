// app/repositories/public.repository.ts
import type { LoginPayload } from '~/types/auth.types';
import type {
  QuestionnaireListItem,
  QuestionnaireDetail,
} from '~/types/questionnaire.types'
import type { QuizResult } from '~/types/quiz.types'

// Public repository — no auth token required
// These calls go directly to the BFF for SSR, or to the same-origin Nuxt server routes in browser
const publicRepository = {

  // ── Questionnaires ──────────────────────────────────────────────────────

  async getQuestionnaires(page = 1): Promise<{ data: QuestionnaireListItem[]; meta: any }> {
    return $fetch(`/api/proxy/questionnaires?page=${page}`)
  },

  async getQuestionnaire(id: number): Promise<QuestionnaireDetail> {
    return $fetch(`/api/proxy/questionnaires/${id}`)
  },

  // ── Quiz Sessions ────────────────────────────────────────────────────────

  async createSession(questionnaireId: number): Promise<{ uuid: string; started_at: string }> {
    return $fetch('/api/proxy/sessions', {
      method: 'POST',
      body: { questionnaire_id: questionnaireId },
    })
  },

  async submitResponses(uuid: string, responses: any[]): Promise<void> {
    return $fetch(`/api/proxy/sessions/${uuid}/responses`, {
      method: 'POST',
      body: { responses },
    })
  },

  async completeSession(uuid: string): Promise<QuizResult> {
    return $fetch(`/api/proxy/sessions/${uuid}/complete`, { method: 'POST' })
  },

  async getResult(uuid: string): Promise<QuizResult> {
    return $fetch(`/api/proxy/sessions/${uuid}/result`)
  },

  // PDF download — handled separately because it's a binary response
  // Returns the URL the browser can hit directly (still proxied for cookie auth)
  getPdfUrl(uuid: string, displayName?: string): string {
    const name = displayName ? `?name=${encodeURIComponent(displayName)}` : ''
    return `/api/proxy/sessions/${uuid}/pdf${name}`
  },

  // ── Auth ────────────────────────────────────────────────────────────────

  async login(payload: LoginPayload): Promise<{ user: { id: number; name: string }; role: 'admin' | 'expert' }> {
    return $fetch('/api/auth/login' as string, { method: 'POST', body: payload })
  },

  async logout(): Promise<void> {
    return $fetch('/api/auth/logout', { method: 'POST' })
  },

  async validateInvitation(token: string): Promise<import('~/types/auth.types').InvitationValidation> {
    return $fetch(`/api/auth/validate-invitation?token=${encodeURIComponent(token)}`)
  },

  async registerExpert(payload: import('~/types/auth.types').RegisterPayload): Promise<void> {
    return $fetch('/api/proxy/register', { method: 'POST', body: payload })
  },



}

export { publicRepository }