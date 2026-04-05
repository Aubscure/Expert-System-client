<!-- app/pages/quiz/[id]/answer.vue -->
<!-- The quiz-taking page — CSR only, stateful, uses the quiz store -->
<script setup lang="ts">
import { publicRepository } from '~/repositories'

definePageMeta({ ssr: false })

const route     = useRoute()
const router    = useRouter()
const quizStore = useQuizStore()

const questionnaire = ref<any>(null)
const loading       = ref(true)
const startError    = ref<string | null>(null)

// Load questionnaire on mount — not SSR since this is the answering page
onMounted(async () => {
  try {
    questionnaire.value = await publicRepository.getQuestionnaire(Number(route.params.id))

    // Create the anonymous session and initialize the store
    const session = await publicRepository.createSession(questionnaire.value.id)
    quizStore.initSession(session.uuid, questionnaire.value.questions.length, questionnaire.value.has_essay_question)
  } catch (err: any) {
    startError.value = 'This quiz is no longer available.'
  } finally {
    loading.value = false
  }
})

// Warn user if they try to leave mid-quiz
onBeforeRouteLeave((_to, _from, next) => {
  if (quizStore.result || quizStore.currentQuestion === 0) {
    next()
    return
  }
  const confirmed = window.confirm('Your progress will be lost if you leave. Are you sure?')
  confirmed ? next() : next(false)
})

const currentQ = computed(() =>
  questionnaire.value?.questions[quizStore.currentQuestion]
)

const isLastQuestion = computed(() =>
  quizStore.currentQuestion >= (questionnaire.value?.questions.length ?? 0)
)

async function handleAnswer(choiceId: number) {
  if (!currentQ.value) return
  quizStore.answerQuestion(currentQ.value.id, choiceId)

  // If all questions answered and no essay — submit immediately
  if (isLastQuestion.value && !questionnaire.value.has_essay_question) {
    await handleSubmit(null)
  }
}

async function handleSubmit(essayQuestionId: number | null) {
  try {
    // Submit triggers score computation + AI analysis on the backend
    await quizStore.submitAndComplete(essayQuestionId ?? 0)
    router.push(`/quiz/${route.params.id}/result`)
  } catch {
    // Error is already in quizStore.error — template will display it
  }
}
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <div v-if="loading" class="flex items-center justify-center h-screen">
      <div class="text-stone-400 text-sm">Loading quiz...</div>
    </div>

    <div v-else-if="startError" class="flex items-center justify-center h-screen">
      <BaseAlert type="error" :message="startError" />
    </div>

    <template v-else>
      <!-- Progress bar — presentational component, receives progress as prop -->
      <QuizProgressBar :progress="quizStore.progress" :current="quizStore.currentQuestion" :total="quizStore.totalQuestions" />

      <div class="max-w-2xl mx-auto px-4 py-16">

        <!-- Error state -->
        <BaseAlert v-if="quizStore.error" type="error" :message="quizStore.error" class="mb-8" />

        <!-- Regular question -->
        <QuizQuestion
          v-if="!isLastQuestion && currentQ"
          :question="currentQ"
          :loading="quizStore.isSubmitting"
          @answer="handleAnswer"
        />

        <!-- Essay question (optional, last) -->
        <QuizEssayInput
          v-else-if="isLastQuestion && questionnaire.has_essay_question"
          :prompt="questionnaire.essay_prompt"
          :loading="quizStore.isSubmitting"
          :model-value="quizStore.essayText"
          @update:model-value="quizStore.setEssayText"
          @submit="handleSubmit(null)"
          @skip="handleSubmit(null)"
        />

      </div>
    </template>
  </div>
</template>