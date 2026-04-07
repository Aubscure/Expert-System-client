<script setup lang="ts">
import { useAuthStore }    from '~/stores/auth.store'
import { expertRepository } from '~/repositories'

definePageMeta({ ssr: false, middleware: 'auth' })

const authStore      = useAuthStore()
const questionnaires = ref<any[]>([])
const loading        = ref(true)
const error          = ref<string | null>(null)

onMounted(async () => {
  try {
    const res          = await expertRepository.getAll()
    questionnaires.value = res.data ??[]
  } catch {
    error.value = 'Failed to load questionnaires.',
    questionnaires.value = []    
  } finally {
    loading.value = false
  }
})

const published = computed(() => questionnaires.value.filter(q => q.status === 'published').length)
const drafts    = computed(() => questionnaires.value.filter(q => q.status === 'draft').length)
</script>

<template>
  <ExpertLayout>
    <div class="max-w-4xl">
      <div class="mb-8">
        <h1 class="font-display text-3xl text-stone-900">
          Welcome, {{ authStore.user?.name }}
        </h1>
        <p class="text-stone-500 mt-1">Here is an overview of your work.</p>
      </div>

      <div v-if="loading" class="grid grid-cols-3 gap-4 mb-8">
        <div v-for="i in 3" :key="i" class="h-24 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <template v-else>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <BaseCard>
            <p class="text-3xl font-semibold text-stone-900">{{ questionnaires.length }}</p>
            <p class="text-xs text-stone-400 mt-1">Total Questionnaires</p>
          </BaseCard>
          <BaseCard>
            <p class="text-3xl font-semibold text-green-600">{{ published }}</p>
            <p class="text-xs text-stone-400 mt-1">Published</p>
          </BaseCard>
          <BaseCard>
            <p class="text-3xl font-semibold text-stone-400">{{ drafts }}</p>
            <p class="text-xs text-stone-400 mt-1">Drafts</p>
          </BaseCard>
        </div>

        <NuxtLink to="/expert/questionnaires">
          <BaseCard hover>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-stone-800">Manage Questionnaires</p>
                <p class="text-sm text-stone-400 mt-0.5">Create, edit, and publish questionnaires</p>
              </div>
              <span class="text-stone-300 text-xl">→</span>
            </div>
          </BaseCard>
        </NuxtLink>
      </template>
    </div>
  </ExpertLayout>
</template>