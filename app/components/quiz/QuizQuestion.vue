<!-- app/components/quiz/QuizQuestion.vue -->
<!-- Presentational — receives question data, emits the chosen answer -->
<script setup lang="ts">
import type { Question } from '~/types/questionnaire.types'

defineProps<{
  question: Question
  loading?: boolean
}>()

const emit = defineEmits<{
  answer: [choiceId: number]
}>()
</script>

<template>
  <div class="animate-fade-in">
    <p class="font-display text-2xl text-stone-900 leading-snug mb-10">
      {{ question.body }}
    </p>

    <div class="space-y-3">
      <button
        v-for="choice in question.choices"
        :key="choice.id"
        :disabled="loading"
        class="w-full text-left px-5 py-4 rounded-2xl border-2 border-stone-200 text-stone-700 text-sm font-medium transition-all duration-150 hover:border-stone-900 hover:text-stone-900 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 disabled:opacity-50 disabled:cursor-not-allowed"
        @click="emit('answer', choice.id)"
      >
        {{ choice.body }}
      </button>
    </div>
  </div>
</template>