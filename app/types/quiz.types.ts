// app/types/quiz.types.ts
import type { SeverityLevel } from './questionnaire.types'

export interface QuizResponse {
  question_id: number
  choice_id: number | null
  essay_text: string | null
}

export interface QuizResult {
  uuid: string
  total_score: number
  completed_at: string
  ai_analysis: string | null
  severity_level: SeverityLevel | null
  questionnaire: {
    id: number
    title: string
  }
}