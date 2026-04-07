<script setup lang="ts">
import { expertRepository } from '~/repositories'

definePageMeta({ ssr: false, middleware: 'auth' })

const questionnaires = ref<any[]>([])
const loading        = ref(true)
const error          = ref<string | null>(null)
const deleting       = ref<number | null>(null)
const toggling       = ref<number | null>(null)
const confirmDelete  = ref<any>(null)

onMounted(load)

async function load() {
  loading.value = true
  try {
  const res = await expertRepository.getAll()
  questionnaires.value = Array.isArray(res) ? res : (res as any).data ?? []
  } catch {
    error.value = 'Failed to load questionnaires.',
    questionnaires.value = []    
  } finally {
    loading.value = false
  }
}

async function toggleVisibility(q: any) {
  toggling.value = q.id
  try {
    await expertRepository.toggleVisibility(q.id, !q.is_visible)
    q.is_visible = !q.is_visible
  } catch {
    error.value = 'Failed to toggle visibility.'
  } finally {
    toggling.value = null
  }
}

async function doDelete() {
  if (!confirmDelete.value) return
  deleting.value = confirmDelete.value.id
  try {
    await expertRepository.delete(confirmDelete.value.id)
    questionnaires.value = questionnaires.value.filter(q => q.id !== confirmDelete.value.id)
    confirmDelete.value  = null
  } catch {
    error.value = 'Failed to delete questionnaire.'
  } finally {
    deleting.value = null
  }
}

function statusVariant(status: string): 'success' | 'default' {
  return status === 'published' ? 'success' : 'default'
}
</script>

<template>
  <ExpertLayout>
    <div class="max-w-4xl">
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="font-display text-3xl text-stone-900">Questionnaires</h1>
          <p class="text-stone-500 mt-1">Manage your questionnaires</p>
        </div>
        <NuxtLink to="/expert/questionnaires/create">
          <BaseButton>+ New Questionnaire</BaseButton>
        </NuxtLink>
      </div>

      <BaseAlert v-if="error" type="error" :message="error" class="mb-4" />

      <div v-if="loading" class="space-y-3">
        <div v-for="i in 3" :key="i" class="h-20 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <div v-else-if="!questionnaires.length" class="text-center py-16">
        <p class="text-stone-400">No questionnaires yet.</p>
        <NuxtLink to="/expert/questionnaires/create" class="block mt-4">
          <BaseButton variant="secondary">Create your first questionnaire</BaseButton>
        </NuxtLink>
      </div>

      <div v-else class="space-y-3">
        <BaseCard v-for="q in questionnaires" :key="q.id">
          <div class="flex items-start gap-4">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h2 class="font-medium text-stone-800">{{ q.title }}</h2>
                <BaseBadge :variant="statusVariant(q.status)" dot>{{ q.status }}</BaseBadge>
                <BaseBadge v-if="q.is_visible" variant="info" dot>Visible</BaseBadge>
              </div>
              <p class="text-xs text-stone-400 mt-1">
                {{ q.questions_count }} questions
                · {{ q.completed_sessions_count ?? 0 }} completed sessions
              </p>
            </div>
            <div class="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              <!-- Visibility toggle — only for published -->
              <BaseButton
                v-if="q.status === 'published'"
                variant="ghost"
                :loading="toggling === q.id"
                @click="toggleVisibility(q)"
              >
                {{ q.is_visible ? 'Hide' : 'Show' }}
              </BaseButton>

              <!-- Results -->
              <NuxtLink :to="`/expert/questionnaires/${q.id}/results`">
                <BaseButton variant="ghost">Results</BaseButton>
              </NuxtLink>

              <!-- Edit -->
              <NuxtLink :to="`/expert/questionnaires/${q.id}/edit`">
                <BaseButton variant="secondary">Edit</BaseButton>
              </NuxtLink>

              <!-- Delete -->
              <BaseButton variant="danger" @click="confirmDelete = q">Delete</BaseButton>
            </div>
          </div>
        </BaseCard>
      </div>
    </div>

    <BaseConfirm
      :model-value="!!confirmDelete"
      title="Delete Questionnaire"
      :message="`Delete &quot;${confirmDelete?.title}&quot;? This cannot be undone. Completed session results will be preserved.`"
      confirm-label="Delete"
      variant="danger"
      :loading="!!deleting"
      @update:model-value="confirmDelete = null"
      @confirm="doDelete"
    />
  </ExpertLayout>
</template>