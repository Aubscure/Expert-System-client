<!-- Admin dashboard — stats + severity chart -->
<script setup lang="ts">
import { useAuthStore }   from '~/stores/auth.store'
import { adminRepository } from '~/repositories'
import type { AdminStats } from '~/types/admin.types'

definePageMeta({ ssr: false, middleware: 'auth' })

const authStore = useAuthStore()
const stats     = ref<AdminStats | null>(null)
const loading   = ref(true)
const error     = ref<string | null>(null)

onMounted(async () => {
  try {
    stats.value = await adminRepository.getStats()
  } catch {
    error.value = 'Failed to load dashboard statistics.'
  } finally {
    loading.value = false
  }
})

const completionRate = computed(() => {
  if (!stats.value || !stats.value.total_sessions_started) return 0
  return Math.round((stats.value.total_sessions_completed / stats.value.total_sessions_started) * 100)
})

// SVG bar chart — no external library needed
const maxCount = computed(() =>
  Math.max(...(stats.value?.severity_distribution.map(d => d.count) ?? [1]))
)
</script>

<template>
  <AdminLayout>
    <div class="max-w-5xl">
      <div class="mb-8">
        <h1 class="font-display text-3xl text-stone-900">Dashboard</h1>
        <p class="text-stone-500 mt-1">System overview for MindCheck</p>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="h-28 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <BaseAlert v-else-if="error" type="error" :message="error" />

      <template v-else-if="stats">
        <!-- Stat cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <BaseCard>
            <p class="text-3xl font-semibold text-stone-900">{{ stats.total_sessions_completed }}</p>
            <p class="text-xs text-stone-400 mt-1">Completed Sessions</p>
          </BaseCard>
          <BaseCard>
            <p class="text-3xl font-semibold text-stone-900">{{ stats.total_sessions_started }}</p>
            <p class="text-xs text-stone-400 mt-1">Sessions Started</p>
          </BaseCard>
          <BaseCard>
            <p class="text-3xl font-semibold text-stone-900">{{ completionRate }}%</p>
            <p class="text-xs text-stone-400 mt-1">Completion Rate</p>
          </BaseCard>
          <BaseCard>
            <p class="text-3xl font-semibold text-stone-900">{{ stats.active_experts }}</p>
            <p class="text-xs text-stone-400 mt-1">Active Experts</p>
          </BaseCard>
        </div>

        <!-- Severity distribution chart -->
        <BaseCard v-if="stats.severity_distribution.length">
          <h2 class="font-semibold text-stone-800 mb-6">Severity Distribution</h2>
          <div class="space-y-4">
            <div
              v-for="level in stats.severity_distribution"
              :key="level.label"
              class="flex items-center gap-4"
            >
              <span class="text-sm text-stone-600 w-24 shrink-0">{{ level.label }}</span>
              <div class="flex-1 bg-stone-100 rounded-full h-3 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-700"
                  :style="{
                    width: `${maxCount > 0 ? (level.count / maxCount) * 100 : 0}%`,
                    backgroundColor: level.color_hex ?? '#78716c',
                  }"
                />
              </div>
              <span class="text-sm font-medium text-stone-700 w-10 text-right shrink-0">
                {{ level.count }}
              </span>
            </div>
          </div>
        </BaseCard>

        <!-- Quick links -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <NuxtLink to="/admin/experts">
            <BaseCard hover>
              <div class="flex items-center justify-between">
                <div>
                  <p class="font-medium text-stone-800">Manage Experts</p>
                  <p class="text-sm text-stone-400 mt-0.5">{{ stats.total_registered_experts }} registered</p>
                </div>
                <span class="text-stone-300 text-xl">→</span>
              </div>
            </BaseCard>
          </NuxtLink>
          <NuxtLink to="/admin/invitations">
            <BaseCard hover>
              <div class="flex items-center justify-between">
                <div>
                  <p class="font-medium text-stone-800">Invitations</p>
                  <p class="text-sm text-stone-400 mt-0.5">Generate registration links</p>
                </div>
                <span class="text-stone-300 text-xl">→</span>
              </div>
            </BaseCard>
          </NuxtLink>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>