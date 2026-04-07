<!-- CSR — stateful quiz-taking experience -->
<script setup lang="ts">
import { publicRepository } from '~/repositories'
import { useQuizStore }      from '~/stores/quiz.store'

definePageMeta({ ssr: false })

const route     = useRoute()
const router    = useRouter()
const quizStore = useQuizStore()
const id        = Number(route.params.id)

const questionnaire = ref<any>(null)
const loading       = ref(true)
const startError    = ref<string | null>(null)

onMounted(async () => {
  try {
    questionnaire.value = await publicRepository.getQuestionnaire(id)
    const session       = await publicRepository.createSession(questionnaire.value.id) as { uuid: string }

    quizStore.initSession(
      session.uuid,
      questionnaire.value.questions.length,
      questionnaire.value.has_essay_question
    )
  } catch {
    startError.value = 'This questionnaire is no longer available.'
  } finally {
    loading.value = false
  }
})

// Warn user before navigating away mid-quiz
onBeforeRouteLeave((_to, _from, next) => {
  if (quizStore.result !== null || quizStore.currentQuestion === 0) return next()
  const ok = window.confirm('Your progress will be lost if you leave. Continue?')
  ok ? next() : next(false)
})

// Cleanup store on unmount to prevent stale state
onUnmounted(() => {
  if (!quizStore.result) quizStore.$reset()
})

const currentQuestion = computed(() =>
  questionnaire.value?.questions?.[quizStore.currentQuestion] ?? null
)

const isOnEssay = computed(() =>
  quizStore.currentQuestion >= (questionnaire.value?.questions?.length ?? 0)
  && questionnaire.value?.has_essay_question
)

const isLastRegularQuestion = computed(() =>
  quizStore.currentQuestion === (questionnaire.value?.questions?.length ?? 0) - 1
)

function handleAnswer(choiceId: number) {
  if (!currentQuestion.value) return
  quizStore.answerQuestion(currentQuestion.value.id, choiceId)

  // After all questions answered and no essay — auto-submit
  if (
    quizStore.currentQuestion >= (questionnaire.value?.questions?.length ?? 0)
    && !questionnaire.value?.has_essay_question
  ) {
    handleSubmit()
  }
}

async function handleSubmit() {
  try {
    await quizStore.submitAndComplete(0)
    router.push(`/quiz/${id}/result`)
  } catch {
    // quizStore.error is set — template displays it
  }
}
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <!-- Loading state -->
    <div v-if="loading" class="flex items-center justify-center h-screen">
      <p class="text-sm text-stone-400">Preparing your questionnaire...</p>
    </div>

    <!-- Fatal error -->
    <div v-else-if="startError" class="flex items-center justify-center h-screen px-4">
      <div class="text-center max-w-sm">
        <BaseAlert type="error" :message="startError" />
        <NuxtLink to="/" class="block mt-4 text-sm text-stone-400 hover:text-stone-700 underline">
          Return to home
        </NuxtLink>
      </div>
    </div>

    <template v-else>
      <!-- Progress bar -->
      <div class="fixed top-0 left-0 right-0 z-10 h-1 bg-stone-200">
        <div
          class="h-full bg-stone-900 transition-all duration-500"
          :style="{ width: `${quizStore.progress}%` }"
        />
      </div>

      <div class="max-w-2xl mx-auto px-4 pt-12 pb-20">
        <!-- Step indicator -->
        <p class="text-xs text-stone-400 mb-8">
          {{ isOnEssay ? 'Final step' : `Question ${quizStore.currentQuestion + 1} of ${quizStore.totalQuestions}` }}
        </p>

        <!-- Submission error -->
        <BaseAlert v-if="quizStore.error" type="error" :message="quizStore.error" class="mb-8" />

        <!-- Regular question -->
        <div v-if="!isOnEssay && currentQuestion" class="animate-fade-in">
          <p class="font-display text-2xl text-stone-900 leading-snug mb-10">
            {{ currentQuestion.body }}
          </p>

          <div class="space-y-3">
            <button
              v-for="choice in currentQuestion.choices"
              :key="choice.id"
              :disabled="quizStore.isSubmitting"
              class="w-full text-left px-5 py-4 rounded-2xl border-2 border-stone-200 text-stone-700 text-sm font-medium transition-all hover:border-stone-900 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 disabled:opacity-50"
              @click="handleAnswer(choice.id)"
            >
              {{ choice.body }}
            </button>
          </div>
        </div>

        <!-- Essay question -->
        <div v-else-if="isOnEssay" class="animate-fade-in">
          <p class="text-xs uppercase tracking-widest text-stone-400 mb-2">Optional</p>
          <p class="font-display text-2xl text-stone-900 leading-snug mb-6">
            {{ questionnaire?.essay_prompt ?? 'Is there anything else you\'d like to share about how you\'ve been feeling?' }}
          </p>

          <textarea
            :value="quizStore.essayText"
            maxlength="2000"
            rows="6"
            placeholder="Share as little or as much as you like..."
            class="w-full resize-none rounded-2xl border-2 border-stone-200 px-5 py-4 text-sm text-stone-700 placeholder-stone-300 transition-colors focus:border-stone-900 focus:outline-none"
            @input="quizStore.setEssayText(($event.target as HTMLTextAreaElement).value)"
          />
          <p class="mt-1 text-right text-xs text-stone-400">
            {{ quizStore.essayText.length }} / 2000
          </p>

          <p class="mt-4 text-xs text-stone-400">
            Your response is used to generate a supportive summary. It is not stored after processing.
          </p>

          <div class="mt-8 flex gap-3">
            <BaseButton :loading="quizStore.isSubmitting" @click="handleSubmit">
              Submit & See Results
            </BaseButton>
            <BaseButton variant="ghost" :disabled="quizStore.isSubmitting" @click="handleSubmit">
              Skip & See Results
            </BaseButton>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>