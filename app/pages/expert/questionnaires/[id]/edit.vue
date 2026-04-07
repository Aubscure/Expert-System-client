<!-- Full questionnaire editor: metadata + questions + choices + severity levels + publish -->
<script setup lang="ts">
import { expertRepository } from '~/repositories'

definePageMeta({ ssr: false, middleware: 'auth' })

const route = useRoute()
const id    = Number(route.params.id)

const questionnaire  = ref<any>(null)
const loading        = ref(true)
const error          = ref<string | null>(null)
const saveError      = ref<string | null>(null)
const publishErrors  = ref<string[]>([])
const publishing     = ref(false)
const showPublish    = ref(false)

// Question management
const newQuestionBody = ref('')
const addingQuestion  = ref(false)
const deletingQ       = ref<number | null>(null)

// Choice management
const newChoice    = reactive<Record<number, { body: string; score_value: string }>>({})
const addingChoice = ref<number | null>(null)

// Severity level management
const newSeverity = reactive({ label: '', min_score: '', max_score: '', description: '', color_hex: '#78716c' })
const addingSev   = ref(false)
const deletingSev = ref<number | null>(null)

onMounted(async () => {
  try {
    questionnaire.value = await expertRepository.getOne(id)
  } catch {
    error.value = 'Questionnaire not found or access denied.'
  } finally {
    loading.value = false
  }
})

// ── Questions ──────────────────────────────────────────────────────────────

async function addQuestion() {
  if (!newQuestionBody.value.trim()) return
  addingQuestion.value = true
  try {
    const q = await expertRepository.addQuestion(id, newQuestionBody.value.trim())
    questionnaire.value.questions.push({ ...(q as any), choices: [] })
    newQuestionBody.value = ''
  } catch {
    saveError.value = 'Failed to add question.'
  } finally {
    addingQuestion.value = false
  }
}

async function deleteQuestion(questionId: number) {
  deletingQ.value = questionId
  try {
    await expertRepository.deleteQuestion(questionId)
    questionnaire.value.questions = questionnaire.value.questions.filter((q: any) => q.id !== questionId)
  } catch {
    saveError.value = 'Failed to delete question.'
  } finally {
    deletingQ.value = null
  }
}

// ── Choices ────────────────────────────────────────────────────────────────

function initNewChoice(questionId: number) {
  if (!newChoice[questionId]) {
    newChoice[questionId] = { body: '', score_value: '0' }
  }
}

async function addChoice(questionId: number) {
  const data = newChoice[questionId]
  if (!data?.body.trim()) return

  addingChoice.value = questionId
  try {
    const c = await expertRepository.addChoice(questionId, {
      body:        data.body.trim(),
      score_value: Number(data.score_value),
    })
    const question = questionnaire.value.questions.find((q: any) => q.id === questionId)
    if (question) question.choices.push(c)
    newChoice[questionId] = { body: '', score_value: '0' }
  } catch {
    saveError.value = 'Failed to add choice.'
  } finally {
    addingChoice.value = null
  }
}

async function deleteChoice(questionId: number, choiceId: number) {
  try {
    await expertRepository.deleteChoice(choiceId)
    const question = questionnaire.value.questions.find((q: any) => q.id === questionId)
    if (question) question.choices = question.choices.filter((c: any) => c.id !== choiceId)
  } catch {
    saveError.value = 'Failed to delete choice.'
  }
}

// ── Severity Levels ────────────────────────────────────────────────────────

async function addSeverityLevel() {
  addingSev.value = true
  try {
    const s = await expertRepository.addSeverityLevel(id, {
      label:       newSeverity.label,
      min_score:   Number(newSeverity.min_score),
      max_score:   Number(newSeverity.max_score),
      description: newSeverity.description || undefined,
      color_hex:   newSeverity.color_hex,
    })
    questionnaire.value.severity_levels.push(s)
    Object.assign(newSeverity, { label: '', min_score: '', max_score: '', description: '', color_hex: '#78716c' })
  } catch (err: any) {
    saveError.value = err?.data?.message ?? 'Failed to add severity level.'
  } finally {
    addingSev.value = false
  }
}

async function deleteSeverityLevel(sId: number) {
  deletingSev.value = sId
  try {
    await expertRepository.deleteSeverityLevel(sId)
    questionnaire.value.severity_levels = questionnaire.value.severity_levels.filter((s: any) => s.id !== sId)
  } catch {
    saveError.value = 'Failed to delete severity level.'
  } finally {
    deletingSev.value = null
  }
}

// ── Publish ────────────────────────────────────────────────────────────────

async function publish() {
  publishing.value = true
  publishErrors.value = []
  try {
    const updated = await expertRepository.publish(id)
    questionnaire.value.status = (updated as any).status
    showPublish.value = false
  } catch (err: any) {
    if (err?.data?.errors) {
      publishErrors.value = err.data.errors
    } else {
      publishErrors.value = [err?.data?.message ?? 'Failed to publish.']
    }
  } finally {
    publishing.value = false
  }
}
</script>

<template>
  <ExpertLayout>
    <div class="max-w-3xl">
      <div class="mb-6 flex items-center justify-between">
        <NuxtLink to="/expert/questionnaires" class="text-sm text-stone-400 hover:text-stone-700">
          ← Questionnaires
        </NuxtLink>
        <BaseButton
          v-if="questionnaire?.status === 'draft'"
          @click="showPublish = true"
        >
          Publish →
        </BaseButton>
        <BaseBadge v-else variant="success" dot>Published</BaseBadge>
      </div>

      <div v-if="loading" class="space-y-4">
        <div class="h-8 w-64 rounded-xl bg-stone-200 animate-pulse" />
        <div class="h-40 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <BaseAlert v-else-if="error" type="error" :message="error" />

      <template v-else-if="questionnaire">
        <h1 class="font-display text-3xl text-stone-900 mb-8">{{ questionnaire.title }}</h1>

        <BaseAlert v-if="saveError" type="error" :message="saveError" class="mb-6" />

        <!-- ── Questions ──────────────────────────────────────────── -->
        <section class="mb-8">
          <h2 class="font-semibold text-stone-700 mb-4">
            Questions
            <span class="text-stone-400 font-normal text-sm ml-1">({{ questionnaire.questions.length }})</span>
          </h2>

          <div class="space-y-4">
            <BaseCard
              v-for="(q, idx) in questionnaire.questions"
              :key="q.id"
              padding="md"
            >
              <div class="flex items-start gap-3 mb-3">
                <span class="text-xs font-medium text-stone-400 mt-0.5 shrink-0">Q{{ idx + 1 }}</span>
                <p class="flex-1 text-sm font-medium text-stone-800">{{ q.body }}</p>
                <button
                  class="text-stone-300 hover:text-red-500 transition-colors shrink-0"
                  :disabled="deletingQ === q.id"
                  @click="deleteQuestion(q.id)"
                >
                  <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clip-rule="evenodd" />
                  </svg>
                </button>
              </div>

              <!-- Choices -->
              <div class="ml-5 space-y-1.5 mb-3">
                <div
                  v-for="c in q.choices"
                  :key="c.id"
                  class="flex items-center gap-2 text-xs text-stone-600 bg-stone-50 rounded-lg px-3 py-1.5"
                >
                  <span class="flex-1">{{ c.body }}</span>
                  <span class="text-stone-400 font-mono">score: {{ c.score_value }}</span>
                  <button
                    class="text-stone-300 hover:text-red-500 transition-colors"
                    @click="deleteChoice(q.id, c.id)"
                  >×</button>
                </div>
              </div>

              <!-- Add choice inline -->
              <div class="ml-5">
                <div v-if="!newChoice[q.id]" @click="initNewChoice(q.id)">
                  <button class="text-xs text-stone-400 hover:text-stone-700 transition-colors">
                    + Add choice
                  </button>
                </div>
                <div v-else class="flex gap-2 items-end">
                  <BaseInput
                    v-model="newChoice[q.id].body"
                    placeholder="Choice text"
                    type="text"
                    class="flex-1"
                  />
                  <div class="w-20">
                    <BaseInput
                      v-model="newChoice[q.id].score_value"
                      label="Score"
                      type="number"
                      placeholder="0"
                    />
                  </div>
                  <BaseButton
                    :loading="addingChoice === q.id"
                    @click="addChoice(q.id)"
                  >Add</BaseButton>
                </div>
              </div>
            </BaseCard>
          </div>

          <!-- Add question form -->
          <BaseCard class="mt-4" padding="md">
            <p class="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3">New Question</p>
            <div class="flex gap-3">
              <BaseInput
                v-model="newQuestionBody"
                placeholder="Question text..."
                type="text"
                class="flex-1"
                @keydown.enter.prevent="addQuestion"
              />
              <BaseButton :loading="addingQuestion" @click="addQuestion">Add</BaseButton>
            </div>
          </BaseCard>
        </section>

        <!-- ── Severity Levels ───────────────────────────────────── -->
        <section>
          <h2 class="font-semibold text-stone-700 mb-4">Severity Levels</h2>

          <div class="space-y-2 mb-4">
            <div
              v-for="s in questionnaire.severity_levels"
              :key="s.id"
              class="flex items-center gap-3 bg-white border border-stone-200 rounded-xl px-4 py-3"
            >
              <span
                class="h-3 w-3 rounded-full shrink-0"
                :style="{ backgroundColor: s.color_hex ?? '#78716c' }"
              />
              <span class="text-sm font-medium text-stone-800 flex-1">{{ s.label }}</span>
              <span class="text-xs text-stone-400 font-mono">{{ s.min_score }}–{{ s.max_score }}</span>
              <button
                class="text-stone-300 hover:text-red-500 transition-colors"
                :disabled="deletingSev === s.id"
                @click="deleteSeverityLevel(s.id)"
              >×</button>
            </div>
          </div>

          <BaseCard padding="md">
            <p class="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-4">Add Severity Level</p>
            <div class="grid grid-cols-2 gap-3">
              <BaseInput v-model="newSeverity.label"     label="Label"     placeholder="e.g. Minimal" />
              <div class="flex gap-2">
                <BaseInput v-model="newSeverity.min_score" label="Min score" type="number" placeholder="0" />
                <BaseInput v-model="newSeverity.max_score" label="Max score" type="number" placeholder="9" />
              </div>
              <BaseInput v-model="newSeverity.description" label="Description (optional)" placeholder="Brief explanation" />
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-stone-700">Color</label>
                <input
                  v-model="newSeverity.color_hex"
                  type="color"
                  class="h-10 w-full rounded-xl border-2 border-stone-200 px-1 cursor-pointer"
                />
              </div>
            </div>
            <BaseButton :loading="addingSev" class="mt-3" @click="addSeverityLevel">
              Add Level
            </BaseButton>
          </BaseCard>
        </section>
      </template>
    </div>

    <!-- Publish review modal -->
    <BaseModal
      v-model="showPublish"
      title="Publish Questionnaire"
      size="md"
    >
      <div class="space-y-4">
        <p class="text-sm text-stone-600">
          Once published, this questionnaire will be visible to the public if visibility is turned on.
          Please review before confirming.
        </p>

        <!-- Publish validation errors from backend -->
        <div v-if="publishErrors.length" class="space-y-1">
          <p class="text-xs font-semibold text-red-600">The following issues must be resolved:</p>
          <ul class="space-y-1">
            <li
              v-for="(err, i) in publishErrors"
              :key="i"
              class="text-xs text-red-600 flex gap-1.5"
            >
              <span>·</span> {{ err }}
            </li>
          </ul>
        </div>

        <!-- Checklist -->
        <ul class="space-y-1.5 text-sm text-stone-600">
          <li class="flex gap-2">
            <span :class="questionnaire?.questions?.length >= 5 ? 'text-green-500' : 'text-red-400'">
              {{ questionnaire?.questions?.length >= 5 ? '✓' : '✗' }}
            </span>
            At least 5 questions ({{ questionnaire?.questions?.length ?? 0 }} added)
          </li>
          <li class="flex gap-2">
            <span :class="questionnaire?.severity_levels?.length >= 2 ? 'text-green-500' : 'text-red-400'">
              {{ questionnaire?.severity_levels?.length >= 2 ? '✓' : '✗' }}
            </span>
            At least 2 severity levels ({{ questionnaire?.severity_levels?.length ?? 0 }} added)
          </li>
        </ul>
      </div>

      <template #footer>
        <BaseButton variant="secondary" @click="showPublish = false">Cancel</BaseButton>
        <BaseButton :loading="publishing" @click="publish">Publish Now</BaseButton>
      </template>
    </BaseModal>
  </ExpertLayout>
</template>