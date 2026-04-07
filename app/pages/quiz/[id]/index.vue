<!-- SSR — Quiz intro page. Shows questionnaire info and a Start button. -->
<script setup lang="ts">
import { publicRepository } from '~/repositories'
import type { QuestionnaireDetail } from '~/types/questionnaire.types'

const route = useRoute()
const id    = Number(route.params.id)

const { data, error } = await useAsyncData(`questionnaire-${id}`, () =>
  publicRepository.getQuestionnaire(id)
)

const questionnaire = computed<QuestionnaireDetail | null>(() => (data.value as QuestionnaireDetail) ?? null)

  const questionCount = computed(() =>
  questionnaire.value?.questions_count   // set by withCount()
  ?? questionnaire.value?.questions?.length  // fallback from eager-loaded relation
  ?? 0
)

useHead({
  title: questionnaire.value ? `${questionnaire.value.title} — MindCheck` : 'MindCheck',
})
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <header class="bg-white border-b border-stone-200">
      <div class="max-w-2xl mx-auto px-4 py-4">
        <NuxtLink to="/" class="text-sm text-stone-400 hover:text-stone-700 transition-colors">
          ← All questionnaires
        </NuxtLink>
      </div>
    </header>

    <main class="max-w-2xl mx-auto px-4 py-12">
      <BaseAlert
        v-if="error"
        type="error"
        message="This questionnaire is not available."
      />

      <template v-else-if="questionnaire">
        <h1 class="font-display text-4xl text-stone-900 leading-tight">
          {{ questionnaire.title }}
        </h1>

        <p v-if="questionnaire.description" class="mt-4 text-stone-500 leading-relaxed">
          {{ questionnaire.description }}
        </p>

        <!-- Info cards -->
        <div class="mt-8 grid grid-cols-2 gap-3">
          <BaseCard padding="sm">
            <p class="text-2xl font-semibold text-stone-800">{{ questionCount }}</p>
            <p class="text-xs text-stone-400 mt-0.5">Questions</p>
          </BaseCard>
          <BaseCard padding="sm">
            <p class="text-2xl font-semibold text-stone-800">~{{ Math.ceil(questionCount * 0.5) }} min</p>
            <p class="text-xs text-stone-400 mt-0.5">Estimated time</p>
          </BaseCard>
        </div>

        <!-- What to expect -->
        <BaseCard class="mt-4">
          <h3 class="text-sm font-semibold text-stone-700 mb-3">Before you begin</h3>
          <ul class="space-y-2 text-sm text-stone-500">
            <li class="flex gap-2">
              <span class="text-stone-300">→</span>
              Answer each question honestly based on how you have been feeling.
            </li>
            <li class="flex gap-2">
              <span class="text-stone-300">→</span>
              Your responses are completely anonymous — no account required.
            </li>
            <li class="flex gap-2">
              <span class="text-stone-300">→</span>
              <strong>Save your results</strong> before closing the tab — they cannot be retrieved later.
            </li>
            <li v-if="questionnaire.has_essay_question" class="flex gap-2">
              <span class="text-stone-300">→</span>
              There is an optional open reflection at the end. You may skip it.
            </li>
          </ul>
        </BaseCard>

        <!-- Disclaimer -->
        <div class="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700">
          <strong>Important:</strong> This is not a medical diagnostic tool. Results are for educational
          and informational purposes only. Please consult a qualified mental health professional for clinical evaluation.
        </div>

        <NuxtLink :to="`/quiz/${questionnaire.id}/answer`" class="block mt-8">
          <BaseButton class="w-full">
            Begin Questionnaire
          </BaseButton>
        </NuxtLink>
      </template>
    </main>
  </div>
</template>