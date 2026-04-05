// app/repositories/expert.repository.ts
// All calls go through the BFF proxy — token handled server-side
import type { QuestionnaireDetail, QuestionnaireListItem } from '~/types/questionnaire.types'

const expertRepository = {

  // ── Questionnaires ────────────────────────────────────────────────────────

  async getAll(): Promise<{ data: QuestionnaireListItem[] }> {
    return $fetch('/api/proxy/expert/questionnaires')
  },

  async getOne(id: number): Promise<QuestionnaireDetail> {
    return $fetch(`/api/proxy/expert/questionnaires/${id}`)
  },

  async create(payload: { title: string; description?: string; has_essay_question: boolean; essay_prompt?: string }) {
    return $fetch('/api/proxy/expert/questionnaires', { method: 'POST', body: payload })
  },

  async update(id: number, payload: Partial<{ title: string; description: string; essay_prompt: string }>) {
    return $fetch(`/api/proxy/expert/questionnaires/${id}`, { method: 'PUT', body: payload })
  },

  async publish(id: number) {
    return $fetch(`/api/proxy/expert/questionnaires/${id}/publish`, { method: 'PATCH' })
  },

  async toggleVisibility(id: number, isVisible: boolean) {
    return $fetch(`/api/proxy/expert/questionnaires/${id}/visibility`, {
      method: 'PATCH',
      body: { is_visible: isVisible },
    })
  },

  async delete(id: number): Promise<void> {
    return $fetch(`/api/proxy/expert/questionnaires/${id}`, { method: 'DELETE' })
  },

  // ── Questions ─────────────────────────────────────────────────────────────

  async addQuestion(questionnaireId: number, body: string) {
    return $fetch(`/api/proxy/expert/questionnaires/${questionnaireId}/questions`, {
      method: 'POST',
      body: { body },
    })
  },

  async updateQuestion(id: number, payload: { body?: string; order_index?: number }) {
    return $fetch(`/api/proxy/expert/questions/${id}`, { method: 'PUT', body: payload })
  },

  async deleteQuestion(id: number): Promise<void> {
    return $fetch(`/api/proxy/expert/questions/${id}`, { method: 'DELETE' })
  },

  // ── Choices ───────────────────────────────────────────────────────────────

  async addChoice(questionId: number, payload: { body: string; score_value: number }) {
    return $fetch(`/api/proxy/expert/questions/${questionId}/choices`, {
      method: 'POST',
      body: payload,
    })
  },

  async updateChoice(id: number, payload: { body?: string; score_value?: number }) {
    return $fetch(`/api/proxy/expert/choices/${id}`, { method: 'PUT', body: payload })
  },

  async deleteChoice(id: number): Promise<void> {
    return $fetch(`/api/proxy/expert/choices/${id}`, { method: 'DELETE' })
  },

  // ── Severity Levels ───────────────────────────────────────────────────────

  async getSeverityLevels(questionnaireId: number) {
    return $fetch(`/api/proxy/expert/questionnaires/${questionnaireId}/severity-levels`)
  },

  async addSeverityLevel(questionnaireId: number, payload: {
    label: string; min_score: number; max_score: number; description?: string; color_hex?: string
  }) {
    return $fetch(`/api/proxy/expert/questionnaires/${questionnaireId}/severity-levels`, {
      method: 'POST',
      body: payload,
    })
  },

  async updateSeverityLevel(id: number, payload: Partial<{
    label: string; min_score: number; max_score: number; description: string; color_hex: string
  }>) {
    return $fetch(`/api/proxy/expert/severity-levels/${id}`, { method: 'PUT', body: payload })
  },

  async deleteSeverityLevel(id: number): Promise<void> {
    return $fetch(`/api/proxy/expert/severity-levels/${id}`, { method: 'DELETE' })
  },

  // ── Results ───────────────────────────────────────────────────────────────

  async getResults(questionnaireId: number) {
    return $fetch(`/api/proxy/expert/questionnaires/${questionnaireId}/results`)
  },
}

export { expertRepository }