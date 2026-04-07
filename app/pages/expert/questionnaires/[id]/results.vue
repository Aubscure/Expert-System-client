<script setup lang="ts">
import { expertRepository } from '~/repositories'

definePageMeta({ ssr: false, middleware: 'auth' })

const route   = useRoute()
const id      = Number(route.params.id)

const sessions = ref<any[]>([])
const loading  = ref(true)
const error    = ref<string | null>(null)

onMounted(async () => {
  try {
    const res: any = await expertRepository.getResults(id)
    sessions.value = res.data
  } catch {
    error.value = 'Failed to load results.'
  } finally {
    loading.value = false
  }
})

function severityStyle(colorHex: string | null) {
  return colorHex ? { color: colorHex } : {}
}
</script>

<template>
  <ExpertLayout>
    <div class="max-w-4xl">
      <div class="mb-8">
        <NuxtLink :to="`/expert/questionnaires/${id}/edit`" class="text-sm text-stone-400 hover:text-stone-700">
          ← Back to editor
        </NuxtLink>
        <h1 class="font-display text-3xl text-stone-900 mt-4">Results</h1>
        <p class="text-stone-500 mt-1">
          Anonymized results — no respondent identity is stored or displayed.
        </p>
      </div>

      <div v-if="loading" class="space-y-3">
        <div v-for="i in 5" :key="i" class="h-14 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <BaseAlert v-else-if="error" type="error" :message="error" />

      <div v-else-if="!sessions.length" class="text-center py-16 text-stone-400">
        No completed sessions yet.
      </div>

      <div v-else>
        <p class="text-sm text-stone-400 mb-4">{{ sessions.length }} completed sessions</p>

        <div class="space-y-3">
          <BaseCard
            v-for="session in sessions"
            :key="session.uuid"
            padding="sm"
          >
            <div class="flex items-center gap-4">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span
                    class="text-sm font-semibold"
                    :style="severityStyle(session.severity_level?.color_hex)"
                  >
                    {{ session.severity_level?.label ?? 'Unknown' }}
                  </span>
                  <span class="text-xs text-stone-400">
                    Score: {{ session.total_score }}
                  </span>
                </div>
                <p class="text-xs text-stone-400 mt-0.5">
                  Completed {{ new Date(session.completed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }}
                </p>
              </div>
              <!-- No UUID shown to expert — privacy -->
            </div>
          </BaseCard>
        </div>
      </div>
    </div>
  </ExpertLayout>
</template>