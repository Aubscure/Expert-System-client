<script setup lang="ts">
import { expertRepository } from '~/repositories'

definePageMeta({ ssr: false, middleware: 'auth' })

const router    = useRouter()
const submitting = ref(false)
const error      = ref<string | null>(null)

const form = reactive({
  title:               '',
  description:         '',
  has_essay_question:  true,
  essay_prompt:        '',
})

async function submit() {
  submitting.value = true
  error.value      = null
  try {
    const q = await expertRepository.create({
      title:              form.title,
      description:        form.description || undefined,
      has_essay_question: form.has_essay_question,
      essay_prompt:       form.has_essay_question ? form.essay_prompt : undefined,
    })
    // Redirect to the edit page to start adding questions
    router.push(`/expert/questionnaires/${(q as any).id}/edit`)
  } catch (err: any) {
    const errors = err?.data?.errors
    if (errors) {
      error.value = Object.values(errors).flat().join(' ')
    } else {
      error.value = err?.data?.message ?? 'Failed to create questionnaire.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <ExpertLayout>
    <div class="max-w-2xl">
      <div class="mb-8">
        <NuxtLink to="/expert/questionnaires" class="text-sm text-stone-400 hover:text-stone-700">
          ← Back to questionnaires
        </NuxtLink>
        <h1 class="font-display text-3xl text-stone-900 mt-4">New Questionnaire</h1>
      </div>

      <BaseAlert v-if="error" type="error" :message="error" class="mb-6" />

      <BaseCard>
        <form class="space-y-5" @submit.prevent="submit">
          <BaseInput
            v-model="form.title"
            label="Title"
            :required="true"
            placeholder="e.g. PHQ-9 Depression Screening"
          />

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-stone-700">Description <span class="text-stone-400 font-normal">(optional)</span></label>
            <textarea
              v-model="form.description"
              rows="3"
              maxlength="500"
              placeholder="Brief description shown to respondents before they start"
              class="resize-none rounded-xl border-2 border-stone-200 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-300 transition-colors focus:border-stone-900 focus:outline-none"
            />
          </div>

          <!-- Essay toggle -->
          <div class="flex items-start gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
            <input
              id="essay-toggle"
              v-model="form.has_essay_question"
              type="checkbox"
              class="mt-0.5 h-4 w-4 rounded accent-stone-900"
            />
            <div>
              <label for="essay-toggle" class="text-sm font-medium text-stone-700 cursor-pointer">
                Include optional open reflection at the end
              </label>
              <p class="text-xs text-stone-400 mt-0.5">
                Respondents can optionally write about how they feel. AI will analyze this along with their score.
              </p>
            </div>
          </div>

          <BaseInput
            v-if="form.has_essay_question"
            v-model="form.essay_prompt"
            label="Essay prompt"
            :required="form.has_essay_question"
            placeholder="e.g. Is there anything else you'd like to share about how you've been feeling?"
          />

          <div class="flex gap-3 pt-2">
            <BaseButton type="submit" :loading="submitting">
              Create &amp; Add Questions →
            </BaseButton>
            <NuxtLink to="/expert/questionnaires">
              <BaseButton variant="ghost">Cancel</BaseButton>
            </NuxtLink>
          </div>
        </form>
      </BaseCard>
    </div>
  </ExpertLayout>
</template>