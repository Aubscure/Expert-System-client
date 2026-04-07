<!-- app/pages/index.vue — replace the script setup block -->
<script setup lang="ts">
import type { QuestionnaireListItem } from '~/types/questionnaire.types'

// useFetch handles SSR gracefully — error state prevents white screen
const { data, pending, error } = await useFetch(
  '/api/public/questionnaires' as string,
  {
    // Return empty data on error instead of throwing — prevents SSR crash
    default: () => ({ data: [] }),
  }
)

// Handle both paginated { data: [] } and flat array responses
const questionnaires = computed<QuestionnaireListItem[]>(() => {
  if (!data.value) return []
  // Laravel paginator returns { data: [...] }
  if (Array.isArray((data.value as any)?.data)) return (data.value as any).data
  // Flat array fallback
  if (Array.isArray(data.value)) return data.value as any
  return []
})
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <!-- Header -->
    <header class="bg-white border-b border-stone-200">
      <div class="max-w-4xl mx-auto px-4 py-8">
        <h1 class="font-display text-4xl text-stone-900">MindCheck</h1>
        <p class="mt-2 text-stone-500 max-w-xl">
          A self-assessment tool for educational purposes. These questionnaires are
          not a substitute for professional mental health evaluation.
        </p>
        <!-- Permanent disclaimer — required on all public pages -->
        <div class="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700">
          <strong>Disclaimer:</strong> This tool is for educational purposes only and does not constitute
          a medical diagnosis. If you are struggling, please contact a qualified mental health professional.
        </div>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 py-10">
      <!-- Loading -->
      <div v-if="pending" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="i in 4" :key="i" class="h-40 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <!-- Error -->
      <BaseAlert v-else-if="error" type="error" message="Unable to load questionnaires. Please try again later." />

      <!-- Empty -->
      <div v-else-if="!questionnaires.length" class="text-center py-20 text-stone-400">
        <p class="text-lg">No questionnaires are currently available.</p>
        <p class="text-sm mt-1">Check back later.</p>
      </div>

      <!-- Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <NuxtLink
          v-for="q in questionnaires"
          :key="q.id"
          :to="`/quiz/${q.id}`"
          class="group block"
        >
          <BaseCard hover>
            <div class="flex flex-col h-full gap-3">
              <h2 class="font-display text-xl text-stone-900 group-hover:text-stone-600 transition-colors leading-snug">
                {{ q.title }}
              </h2>
              <p v-if="q.description" class="text-sm text-stone-500 leading-relaxed flex-1">
                {{ q.description }}
              </p>
              <div class="flex items-center gap-3 mt-auto pt-2 border-t border-stone-100">
                <span class="text-xs text-stone-400">{{ q.questions_count }} questions</span>
                <span v-if="q.has_essay_question" class="text-xs text-stone-400">+ open reflection</span>
                <span class="ml-auto text-xs font-medium text-stone-700 group-hover:text-stone-900 transition-colors">
                  Start →
                </span>
              </div>
            </div>
          </BaseCard>
        </NuxtLink>
      </div>
    </main>
  </div>
</template>