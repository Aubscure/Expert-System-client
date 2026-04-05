// app/types/questionnaire.types.ts
export interface Choice {
  id: number
  body: string
  order_index: number
  // score_value intentionally omitted — backend never sends it to public
}

export interface Question {
  id: number
  body: string
  order_index: number
  choices: Choice[]
}

export interface SeverityLevel {
  id: number
  label: string
  min_score: number
  max_score: number
  description: string | null
  color_hex: string | null
  order_index: number
}

export interface QuestionnaireListItem {
  id: number
  title: string
  description: string | null
  has_essay_question: boolean
  questions_count: number
  created_at: string
}

export interface QuestionnaireDetail extends QuestionnaireListItem {
  essay_prompt: string | null
  questions: Question[]
  // Only present in expert view — absent from public response
  status?: 'draft' | 'published'
  is_visible?: boolean
  severity_levels?: SeverityLevel[]
}