// app/stores/quiz.store.ts
// Ephemeral — lives only for the duration of the quiz-taking session
// When the user closes the tab, this is gone. That is intentional and correct.
import { defineStore } from 'pinia'
import { publicRepository } from '~/repositories'
import type { QuizResponse, QuizResult } from '~/types/quiz.types'

export const useQuizStore = defineStore('quiz', () => {

  // The server-generated UUID for this session
  // This is not sensitive — it's random and has no PII attached
  // We store it in the Pinia store (in-memory) — not localStorage, not sessionStorage
  const sessionUuid     = ref<string | null>(null)
  const currentQuestion = ref<number>(0)
  const responses       = ref<Map<number, QuizResponse>>(new Map())
  const essayText       = ref<string>('')
  const result          = ref<QuizResult | null>(null)
  const isSubmitting    = ref<boolean>(false)
  const error           = ref<string | null>(null)

  const totalQuestions = ref<number>(0)
  const progress       = computed(() =>
    totalQuestions.value ? Math.round((currentQuestion.value / totalQuestions.value) * 100) : 0
  )
  const hasEssayQuestion = ref<boolean>(false)

  function initSession(uuid: string, questionCount: number, hasEssay: boolean): void {
    sessionUuid.value     = uuid
    totalQuestions.value  = questionCount
    hasEssayQuestion.value = hasEssay
    currentQuestion.value = 0
    responses.value       = new Map()
    essayText.value       = ''
    result.value          = null
    error.value           = null
  }

  function answerQuestion(questionId: number, choiceId: number): void {
    responses.value.set(questionId, { question_id: questionId, choice_id: choiceId, essay_text: null })
    currentQuestion.value = Math.min(currentQuestion.value + 1, totalQuestions.value)
  }

  function setEssayText(text: string): void {
    // Limit client-side to prevent accidental huge payloads
    essayText.value = text.slice(0, 2000)
  }

  async function submitAndComplete(questionId: number): Promise<void> {
    if (!sessionUuid.value) return

    isSubmitting.value = true
    error.value        = null

    try {
      // Build the full responses array including the optional essay
      const allResponses = Array.from(responses.value.values())

      if (hasEssayQuestion.value && essayText.value.trim()) {
        allResponses.push({
          question_id: questionId,
          choice_id:   null,
          essay_text:  essayText.value.trim(),
        })
      }

      await publicRepository.submitResponses(sessionUuid.value, allResponses)
      result.value = await publicRepository.completeSession(sessionUuid.value)
    } catch (err: any) {
      error.value = err?.data?.message ?? 'Something went wrong. Please try again.'
      throw err
    } finally {
      isSubmitting.value = false
    }
  }

  function $reset(): void {
    sessionUuid.value     = null
    currentQuestion.value = 0
    responses.value       = new Map()
    essayText.value       = ''
    result.value          = null
    isSubmitting.value    = false
    error.value           = null
    totalQuestions.value  = 0
  }

  return {
    sessionUuid, currentQuestion, responses, essayText,
    result, isSubmitting, error, progress, totalQuestions,
    initSession, answerQuestion, setEssayText, submitAndComplete, $reset,
  }
})